import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  RefreshCw,
  Settings,
  Eye,
  Rocket,
  BarChart3,
  Target,
  Users,
  Bell,
  Megaphone,
  Fingerprint,
  Globe,
  Database,
  Cloud,
  Server,
  Smartphone,
  History,
  FileText,
  ArrowRight,
  AlertTriangle,
  Check,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface ConsentPurpose {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  legalBasis: "consent" | "legitimate_interest" | "contract" | "legal_obligation";
  granularity: "all_or_nothing" | "category_level" | "vendor_level";
  vendorCount: number;
}

interface IntegrationSystem {
  id: string;
  name: string;
  type: "crm" | "analytics" | "marketing" | "mobile" | "database" | "cloud";
  status: "pending" | "syncing" | "synced" | "failed";
  lastSync?: string;
  consentRecords?: number;
}

interface HistoryEntry {
  id: string;
  timestamp: string;
  action: "enabled" | "disabled" | "updated" | "synced";
  purpose: string;
  system?: string;
  user: string;
}

const initialPurposes: ConsentPurpose[] = [
  {
    id: "marketing",
    name: "Marketing Communications",
    description: "Email newsletters, promotional offers, and marketing campaigns",
    icon: <Megaphone className="h-5 w-5" />,
    enabled: true,
    legalBasis: "consent",
    granularity: "category_level",
    vendorCount: 12,
  },
  {
    id: "analytics",
    name: "Analytics & Performance",
    description: "Website analytics, performance monitoring, and usage statistics",
    icon: <BarChart3 className="h-5 w-5" />,
    enabled: true,
    legalBasis: "legitimate_interest",
    granularity: "vendor_level",
    vendorCount: 8,
  },
  {
    id: "personalization",
    name: "Personalization",
    description: "Personalized content, recommendations, and user experience customization",
    icon: <Target className="h-5 w-5" />,
    enabled: false,
    legalBasis: "consent",
    granularity: "category_level",
    vendorCount: 6,
  },
  {
    id: "social",
    name: "Social Media Features",
    description: "Social sharing, login integrations, and embedded social content",
    icon: <Users className="h-5 w-5" />,
    enabled: false,
    legalBasis: "consent",
    granularity: "all_or_nothing",
    vendorCount: 4,
  },
  {
    id: "notifications",
    name: "Push Notifications",
    description: "Browser and mobile push notifications for updates and",
    icon: <Bell className="h-5 w-5" />,
    enabled: true,
    legalBasis: "consent",
    granularity: "category_level",
    vendorCount: 3,
  },
  {
    id: "biometric",
    name: "Biometric Data",
    description: "Fingerprint, face recognition, and other biometric authentication",
    icon: <Fingerprint className="h-5 w-5" />,
    enabled: false,
    legalBasis: "consent",
    granularity: "all_or_nothing",
    vendorCount: 2,
  },
];

const initialSystems: IntegrationSystem[] = [
  { id: "sys-1", name: "Salesforce CRM", type: "crm", status: "pending", consentRecords: 45000 },
  {
    id: "sys-2",
    name: "Google Analytics",
    type: "analytics",
    status: "pending",
    consentRecords: 128000,
  },
  {
    id: "sys-3",
    name: "HubSpot Marketing",
    type: "marketing",
    status: "pending",
    consentRecords: 67000,
  },
  {
    id: "sys-4",
    name: "Mobile App (iOS/Android)",
    type: "mobile",
    status: "pending",
    consentRecords: 89000,
  },
  {
    id: "sys-5",
    name: "Customer Database",
    type: "database",
    status: "pending",
    consentRecords: 250000,
  },
  { id: "sys-6", name: "AWS Data Lake", type: "cloud", status: "pending", consentRecords: 180000 },
];

const initialHistory: HistoryEntry[] = [
  {
    id: "h-1",
    timestamp: "2024-12-23T10:30:00Z",
    action: "enabled",
    purpose: "Marketing Communications",
    user: "admin@company.com",
  },
  {
    id: "h-2",
    timestamp: "2024-12-23T10:28:00Z",
    action: "disabled",
    purpose: "Social Media Features",
    user: "privacy@company.com",
  },
  {
    id: "h-3",
    timestamp: "2024-12-23T10:25:00Z",
    action: "updated",
    purpose: "Analytics & Performance",
    user: "admin@company.com",
  },
  {
    id: "h-4",
    timestamp: "2024-12-22T16:45:00Z",
    action: "synced",
    purpose: "All Purposes",
    system: "Salesforce CRM",
    user: "system",
  },
  {
    id: "h-5",
    timestamp: "2024-12-22T14:20:00Z",
    action: "enabled",
    purpose: "Push Notifications",
    user: "marketing@company.com",
  },
];

export default function ConsentCenterDemo() {
  const [activePhase, setActivePhase] = useState<"configure" | "preview" | "deploy">("configure");
  const [purposes, setPurposes] = useState<ConsentPurpose[]>(initialPurposes);
  const [systems, setSystems] = useState<IntegrationSystem[]>(initialSystems);
  const [history, setHistory] = useState<HistoryEntry[]>(initialHistory);
  const [logs, setLogs] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [deployProgress, setDeployProgress] = useState(0);
  const [isDeploying, setIsDeploying] = useState(false);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const addHistoryEntry = (action: HistoryEntry["action"], purpose: string, system?: string) => {
    const entry: HistoryEntry = {
      id: `h-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      purpose,
      system,
      user: "demo@halogate.io",
    };
    setHistory((prev) => [entry, ...prev]);
  };

  const togglePurpose = (purposeId: string) => {
    setPurposes((prev) =>
      prev.map((p) => {
        if (p.id === purposeId) {
          const newEnabled = !p.enabled;
          addLog(`${newEnabled ? "Enabled" : "Disabled"} consent for: ${p.name}`);
          addHistoryEntry(newEnabled ? "enabled" : "disabled", p.name);
          return { ...p, enabled: newEnabled };
        }
        return p;
      }),
    );
  };

  const updateLegalBasis = (purposeId: string, basis: ConsentPurpose["legalBasis"]) => {
    setPurposes((prev) =>
      prev.map((p) => {
        if (p.id === purposeId) {
          addLog(`Updated legal basis for ${p.name} to: ${basis.replace("_", " ")}`);
          addHistoryEntry("updated", p.name);
          return { ...p, legalBasis: basis };
        }
        return p;
      }),
    );
  };

  const updateGranularity = (purposeId: string, granularity: ConsentPurpose["granularity"]) => {
    setPurposes((prev) =>
      prev.map((p) => {
        if (p.id === purposeId) {
          addLog(`Updated granularity for ${p.name} to: ${granularity.replace(/_/g, " ")}`);
          addHistoryEntry("updated", p.name);
          return { ...p, granularity };
        }
        return p;
      }),
    );
  };

  const syncSystems = async () => {
    setIsSyncing(true);
    addLog("Starting consent preference sync across all systems...");

    for (let i = 0; i < systems.length; i++) {
      const system = systems[i];

      setSystems((prev) => prev.map((s, idx) => (idx === i ? { ...s, status: "syncing" } : s)));

      addLog(`Syncing preferences to ${system.name}...`);
      await new Promise((r) => setTimeout(r, 800));

      const success = Math.random() > 0.1;
      const newStatus = success ? "synced" : "failed";

      setSystems((prev) =>
        prev.map((s, idx) =>
          idx === i
            ? {
                ...s,
                status: newStatus,
                lastSync: success ? new Date().toISOString() : undefined,
              }
            : s,
        ),
      );

      if (success) {
        addLog(`synced ${system.consentRecords?.toLocaleString()} records to ${system.name}`);
        addHistoryEntry("synced", "All Purposes", system.name);
      } else {
        addLog(`Failed to sync with ${system.name} - Connection timeout`);
      }
    }

    setIsSyncing(false);
    addLog("Sync operation complete.");
    toast({
      title: "Sync Complete",
      description: "Consent preferences have been synchronized",
    });
  };

  const deployConfiguration = async () => {
    setIsDeploying(true);
    setDeployProgress(0);
    addLog("Starting deployment of consent configuration...");

    const steps = [
      "Validating configuration...",
      "Generating consent banner widget...",
      "Updating preference center...",
      "Publishing to CDN...",
      "Invalidating cache...",
      "Deployment complete!",
    ];

    for (let i = 0; i < steps.length; i++) {
      addLog(steps[i]);
      setDeployProgress(((i + 1) / steps.length) * 100);
      await new Promise((r) => setTimeout(r, 600));
    }

    setIsDeploying(false);
    toast({
      title: "Deployment Successful",
      description: "Your consent configuration is now live.",
    });
  };

  const getSystemIcon = (type: IntegrationSystem["type"]) => {
    switch (type) {
      case "crm":
        return <Users className="h-5 w-5" />;
      case "analytics":
        return <BarChart3 className="h-5 w-5" />;
      case "marketing":
        return <Megaphone className="h-5 w-5" />;
      case "mobile":
        return <Smartphone className="h-5 w-5" />;
      case "database":
        return <Database className="h-5 w-5" />;
      case "cloud":
        return <Cloud className="h-5 w-5" />;
      default:
        return <Server className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: IntegrationSystem["status"]) => {
    switch (status) {
      case "synced":
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Synced
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" /> Failed
          </Badge>
        );
      case "syncing":
        return (
          <Badge variant="secondary">
            <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Syncing
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" /> Pending
          </Badge>
        );
    }
  };

  const getLegalBasisLabel = (basis: ConsentPurpose["legalBasis"]) => {
    switch (basis) {
      case "consent":
        return "Explicit Consent";
      case "legitimate_interest":
        return "Legitimate Interest";
      case "contract":
        return "Contractual Necessity";
      case "legal_obligation":
        return "Legal Obligation";
    }
  };

  const getGranularityLabel = (granularity: ConsentPurpose["granularity"]) => {
    switch (granularity) {
      case "all_or_nothing":
        return "All or Nothing";
      case "category_level":
        return "Category Level";
      case "vendor_level":
        return "Vendor Level";
    }
  };

  const getActionIcon = (action: HistoryEntry["action"]) => {
    switch (action) {
      case "enabled":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "disabled":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "updated":
        return <RefreshCw className="h-4 w-4 text-blue-600" />;
      case "synced":
        return <Cloud className="h-4 w-4 text-purple-600" />;
    }
  };

  const enabledCount = purposes.filter((p) => p.enabled).length;
  const syncedCount = systems.filter((s) => s.status === "synced").length;
  const totalRecords = systems.reduce((acc, s) => acc + (s.consentRecords || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="border-b bg-card">
        {" "}
        <div className="container mx-auto px-6 py-4">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back-to-demos"
                asChild
                aria-label="Go back"
              >
                <Link href="/demos">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-demo-title">
                  Consent Preference Center Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  Interactive consent management simulation
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Shield className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  {" "}
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {" "}
          <Card className={activePhase === "configure" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Settings className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 1: Configure
                </CardTitle>{" "}
                {enabledCount > 0 && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                Set up consent purposes and legal bases
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {enabledCount}/{purposes.length} purposes active
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("configure")}
                  variant={activePhase === "configure" ? "default" : "outline"}
                  data-testid="button-phase-configure"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "preview" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Eye className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 2: Preview
                </CardTitle>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                Preview consent banner and preference center
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">Widget ready</span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("preview")}
                  variant={activePhase === "preview" ? "default" : "outline"}
                  data-testid="button-phase-preview"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "deploy" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Rocket className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 3: Deploy
                </CardTitle>{" "}
                {deployProgress === 100 && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                Deploy configuration and sync systems
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {syncedCount}/{systems.length} synced
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("deploy")}
                  variant={activePhase === "deploy" ? "default" : "outline"}
                  data-testid="button-phase-deploy"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2">
            {" "}
            {activePhase === "configure" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Consent Purpose Configuration</CardTitle>{" "}
                      <CardDescription>
                        Configure granular consent toggles by purpose
                      </CardDescription>{" "}
                    </div>{" "}
                    <Badge variant="secondary">{enabledCount} Active</Badge>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {purposes.map((purpose) => (
                      <div
                        key={purpose.id}
                        className="p-4 border rounded-md space-y-4"
                        data-testid={`purpose-${purpose.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-4">
                          {" "}
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            {" "}
                            <div className="p-2 rounded-md bg-muted"> {purpose.icon}</div>{" "}
                            <div className="min-w-0 flex-1">
                              {" "}
                              <div className="font-medium flex items-center gap-2 flex-wrap">
                                {" "}
                                {purpose.name}
                                <Badge variant="outline">{purpose.vendorCount} vendors</Badge>{" "}
                              </div>{" "}
                              <div className="text-sm text-muted-foreground mt-1">
                                {purpose.description}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Switch
                            checked={purpose.enabled}
                            onCheckedChange={() => togglePurpose(purpose.id)}
                            data-testid={`switch-purpose-${purpose.id}`}
                          />{" "}
                        </div>{" "}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-12">
                          {" "}
                          <div className="space-y-2">
                            {" "}
                            <label className="text-sm font-medium">Legal Basis</label>{" "}
                            <Select
                              value={purpose.legalBasis}
                              onValueChange={(v) =>
                                updateLegalBasis(purpose.id, v as ConsentPurpose["legalBasis"])
                              }
                            >
                              {" "}
                              <SelectTrigger data-testid={`select-legal-basis-${purpose.id}`}>
                                {" "}
                                <SelectValue />{" "}
                              </SelectTrigger>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="consent">Explicit Consent</SelectItem>{" "}
                                <SelectItem value="legitimate_interest">
                                  Legitimate Interest
                                </SelectItem>{" "}
                                <SelectItem value="contract">Contractual Necessity</SelectItem>{" "}
                                <SelectItem value="legal_obligation">
                                  Legal Obligation
                                </SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                          </div>{" "}
                          <div className="space-y-2">
                            {" "}
                            <label className="text-sm font-medium">Granularity</label>{" "}
                            <Select
                              value={purpose.granularity}
                              onValueChange={(v) =>
                                updateGranularity(purpose.id, v as ConsentPurpose["granularity"])
                              }
                            >
                              {" "}
                              <SelectTrigger data-testid={`select-granularity-${purpose.id}`}>
                                {" "}
                                <SelectValue />{" "}
                              </SelectTrigger>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="all_or_nothing">All or Nothing</SelectItem>{" "}
                                <SelectItem value="category_level">Category Level</SelectItem>{" "}
                                <SelectItem value="vendor_level">Vendor Level</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                  <div className="mt-6 flex justify-end">
                    {" "}
                    <Button
                      onClick={() => setActivePhase("preview")}
                      data-testid="button-continue-to-preview"
                    >
                      {" "}
                      Continue to Preview
                      <ArrowRight className="h-4 w-4 ml-2" />{" "}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "preview" && (
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Consent Banner Preview</CardTitle>{" "}
                    <CardDescription>
                      Preview how the consent banner will appear
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="border rounded-md p-6 bg-muted/30">
                      {" "}
                      <div className="bg-card border rounded-md p-4 shadow-lg max-w-lg mx-auto">
                        {" "}
                        <div className="flex items-start gap-3 mb-4">
                          {" "}
                          <Shield className="h-6 w-6 text-primary flex-shrink-0" />{" "}
                          <div>
                            {" "}
                            <h3 className="font-semibold">We value your privacy</h3>{" "}
                            <p className="text-sm text-muted-foreground mt-1">
                              We use cookies and similar technologies to
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-2 mb-4">
                          {" "}
                          {purposes
                            .filter((p) => p.enabled)
                            .slice(0, 3)
                            .map((purpose) => (
                              <div
                                key={purpose.id}
                                className="flex items-center justify-between gap-2 p-2 bg-muted/50 rounded"
                              >
                                {" "}
                                <span className="text-sm font-medium">{purpose.name}</span>{" "}
                                <Switch checked={true} disabled className="scale-75" />{" "}
                              </div>
                            ))}
                          {purposes.filter((p) => p.enabled).length > 3 && (
                            <p className="text-xs text-muted-foreground text-center">
                              {" "}
                              +{purposes.filter((p) => p.enabled).length - 3} more purposes
                            </p>
                          )}
                        </div>{" "}
                        <div className="flex gap-2">
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            data-testid="button-banner-reject"
                          >
                            {" "}
                            Reject All
                          </Button>{" "}
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            data-testid="button-banner-customize"
                          >
                            {" "}
                            Customize
                          </Button>{" "}
                          <Button size="sm" className="flex-1" data-testid="button-banner-accept">
                            {" "}
                            Accept All
                          </Button>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Preference Center Preview</CardTitle>{" "}
                    <CardDescription>
                      Full preference center that users can access
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="border rounded-md p-6 bg-muted/30">
                      {" "}
                      <div className="bg-card border rounded-md p-6 shadow-lg max-w-2xl mx-auto">
                        {" "}
                        <div className="flex items-center gap-2 mb-4">
                          {" "}
                          <Globe className="h-5 w-5 text-primary" />{" "}
                          <h3 className="font-semibold text-lg">Privacy Preference Center</h3>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-6">
                          Manage your privacy preferences
                        </p>{" "}
                        <div className="space-y-3">
                          {" "}
                          {purposes.map((purpose) => (
                            <div
                              key={purpose.id}
                              className="flex items-center justify-between gap-4 p-3 border rounded-md"
                            >
                              {" "}
                              <div className="flex items-center gap-3">
                                {" "}
                                <div className="p-1.5 rounded bg-muted"> {purpose.icon}</div>{" "}
                                <div>
                                  {" "}
                                  <div className="font-medium text-sm">{purpose.name}</div>{" "}
                                  <div className="text-xs text-muted-foreground">
                                    {" "}
                                    {getLegalBasisLabel(purpose.legalBasis)}
                                  </div>{" "}
                                </div>{" "}
                              </div>{" "}
                              <Switch checked={purpose.enabled} disabled />{" "}
                            </div>
                          ))}
                        </div>{" "}
                        <div className="flex gap-2 mt-6">
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() =>
                              toast({
                                title: "Demo: Cancel",
                                description: "User cancelled preference changes",
                              })
                            }
                            data-testid="button-demo-cancel"
                          >
                            Cancel
                          </Button>{" "}
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() =>
                              toast({
                                title: "Demo: Preferences Saved",
                                description: "User preferences synced across connected systems",
                              })
                            }
                            data-testid="button-demo-save-preferences"
                          >
                            Save Preferences
                          </Button>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="mt-6 flex justify-end gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() => setActivePhase("configure")}
                        data-testid="button-back-to-configure"
                      >
                        {" "}
                        Back to Configure
                      </Button>{" "}
                      <Button
                        onClick={() => setActivePhase("deploy")}
                        data-testid="button-continue-to-deploy"
                      >
                        {" "}
                        Continue to Deploy
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            )}
            {activePhase === "deploy" && (
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle>Integration Status</CardTitle>{" "}
                        <CardDescription>Sync consent preferences</CardDescription>{" "}
                      </div>{" "}
                      <Button
                        onClick={syncSystems}
                        disabled={isSyncing}
                        data-testid="button-sync-systems"
                      >
                        {" "}
                        {isSyncing ? (
                          <>
                            {" "}
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Syncing...
                          </>
                        ) : (
                          <>
                            {" "}
                            <RefreshCw className="h-4 w-4 mr-2" /> Sync All Systems
                          </>
                        )}
                      </Button>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      {systems.map((system) => (
                        <div
                          key={system.id}
                          className="flex items-center justify-between gap-4 p-4 border rounded-md"
                          data-testid={`system-${system.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              {getSystemIcon(system.type)}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="font-medium">{system.name}</div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {" "}
                                {system.consentRecords?.toLocaleString()} records
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          {getStatusBadge(system.status)}
                        </div>
                      ))}
                    </div>{" "}
                    {syncedCount > 0 && (
                      <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                        {" "}
                        <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                          {" "}
                          <CheckCircle2 className="h-5 w-5" />{" "}
                          <span className="font-medium">
                            {" "}
                            {syncedCount} of {systems.length} systems synchronized
                          </span>{" "}
                        </div>{" "}
                        <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                          {" "}
                          {totalRecords.toLocaleString()} consent records updated across systems.
                        </p>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle>Deploy Configuration</CardTitle>{" "}
                        <CardDescription>
                          Publish consent configuration to production
                        </CardDescription>{" "}
                      </div>{" "}
                      <Button
                        onClick={deployConfiguration}
                        disabled={isDeploying || deployProgress === 100}
                        data-testid="button-deploy"
                      >
                        {" "}
                        {isDeploying ? (
                          <>
                            {" "}
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Deploying...
                          </>
                        ) : deployProgress === 100 ? (
                          <>
                            {" "}
                            <Check className="h-4 w-4 mr-2" /> Deployed
                          </>
                        ) : (
                          <>
                            {" "}
                            <Rocket className="h-4 w-4 mr-2" /> Deploy Now
                          </>
                        )}
                      </Button>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div>
                        {" "}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          {" "}
                          <span className="text-sm font-medium">Deployment Progress</span>{" "}
                          <span className="text-sm text-muted-foreground">
                            {Math.round(deployProgress)}%
                          </span>{" "}
                        </div>{" "}
                        <Progress value={deployProgress} data-testid="progress-deploy" />{" "}
                      </div>{" "}
                      {deployProgress === 100 && (
                        <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                          {" "}
                          <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                            {" "}
                            <CheckCircle2 className="h-5 w-5" />{" "}
                            <span className="font-medium">Deployment Successful</span>{" "}
                          </div>{" "}
                          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                            {" "}
                            Your consent configuration is now live and active.
                          </p>{" "}
                        </div>
                      )}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <History className="h-4 w-4" /> Preference History
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-64" data-testid="history-timeline">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {history.slice(0, 10).map((entry, index) => (
                      <div key={entry.id} className="flex gap-3">
                        {" "}
                        <div className="flex flex-col items-center">
                          {" "}
                          {getActionIcon(entry.action)}
                          {index < history.slice(0, 10).length - 1 && (
                            <div className="w-px h-full bg-border mt-1" />
                          )}
                        </div>{" "}
                        <div className="flex-1 min-w-0 pb-4">
                          {" "}
                          <div className="text-sm font-medium capitalize">
                            {" "}
                            {entry.action} {entry.purpose}
                          </div>{" "}
                          {entry.system && (
                            <div className="text-xs text-muted-foreground"> via {entry.system}</div>
                          )}
                          <div className="text-xs text-muted-foreground mt-1">
                            {" "}
                            {new Date(entry.timestamp).toLocaleString()} by {entry.user}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <FileText className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-48" data-testid="activity-log">
                  {" "}
                  {logs.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-4">
                      {" "}
                      No activity yet. Configure consent purposes to begin.
                    </div>
                  ) : (
                    <div className="space-y-1 font-mono text-xs">
                      {" "}
                      {logs.map((log, i) => (
                        <div key={i} className="text-muted-foreground">
                          {log}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <BarChart3 className="h-4 w-4" /> Configuration Summary
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Active Purposes</span>{" "}
                    <Badge variant="secondary">{enabledCount}</Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Total Vendors</span>{" "}
                    <Badge variant="secondary">
                      {" "}
                      {purposes.filter((p) => p.enabled).reduce((acc, p) => acc + p.vendorCount, 0)}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Systems Synced</span>{" "}
                    <Badge variant="secondary">
                      {syncedCount}/{systems.length}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Total Records</span>{" "}
                    <Badge variant="secondary">{totalRecords.toLocaleString()}</Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Deploy Status</span>{" "}
                    <Badge variant={deployProgress === 100 ? "default" : "outline"}>
                      {" "}
                      {deployProgress === 100 ? "Live" : "Pending"}
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
