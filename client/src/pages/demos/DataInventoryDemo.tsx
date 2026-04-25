import { useState, useEffect } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Database,
  Server,
  CheckCircle2,
  Play,
  RefreshCw,
  Shield,
  Search,
  Network,
  Globe,
  Users,
  FileText,
  Mail,
  Phone,
  CreditCard,
  MapPin,
  ArrowRight,
  AlertTriangle,
  Building2,
  LayoutGrid,
  Workflow,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface DataSystem {
  id: string;
  name: string;
  type: "crm" | "hr" | "marketing" | "finance" | "analytics" | "storage";
  status: "pending" | "scanning" | "discovered" | "classified";
  recordCount?: number;
  piiTypes?: string[];
  classification?: "public" | "internal" | "confidential" | "secret";
  region?: string;
  scanProgress?: number;
}

interface DataFlow {
  id: string;
  sourceId: string;
  targetId: string;
  dataTypes: string[];
  isCrossBorder: boolean;
  sourceRegion?: string;
  targetRegion?: string;
  animated: boolean;
}

interface PIIType {
  type: string;
  icon: typeof Mail;
  count: number;
  classification: "public" | "internal" | "confidential" | "secret";
  systems: string[];
}

const initialSystems: DataSystem[] = [
  { id: "sys-1", name: "Salesforce CRM", type: "crm", status: "pending", region: "US" },
  { id: "sys-2", name: "Workday HR", type: "hr", status: "pending", region: "US" },
  { id: "sys-3", name: "HubSpot Marketing", type: "marketing", status: "pending", region: "EU" },
  { id: "sys-4", name: "NetSuite Finance", type: "finance", status: "pending", region: "US" },
  { id: "sys-5", name: "Google Analytics", type: "analytics", status: "pending", region: "EU" },
  { id: "sys-6", name: "AWS S3 Storage", type: "storage", status: "pending", region: "APAC" },
];

const piiTypes: PIIType[] = [
  { type: "Email Address", icon: Mail, count: 0, classification: "internal", systems: [] },
  { type: "Phone Number", icon: Phone, count: 0, classification: "internal", systems: [] },
  { type: "Social Security Number", icon: Shield, count: 0, classification: "secret", systems: [] },
  { type: "Credit Card", icon: CreditCard, count: 0, classification: "confidential", systems: [] },
  { type: "Physical Address", icon: MapPin, count: 0, classification: "internal", systems: [] },
  { type: "Date of Birth", icon: Users, count: 0, classification: "confidential", systems: [] },
];

const systemPositions: Record<string, { x: number; y: number }> = {
  "sys-1": { x: 100, y: 80 },
  "sys-2": { x: 300, y: 80 },
  "sys-3": { x: 500, y: 80 },
  "sys-4": { x: 100, y: 220 },
  "sys-5": { x: 300, y: 220 },
  "sys-6": { x: 500, y: 220 },
};

export default function DataInventoryDemo() {
  const [activePhase, setActivePhase] = useState<"discovery" | "classification" | "mapping">(
    "discovery",
  );
  const [systems, setSystems] = useState<DataSystem[]>(initialSystems);
  const [discoveredPII, setDiscoveredPII] = useState<PIIType[]>(piiTypes);
  const [dataFlows, setDataFlows] = useState<DataFlow[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [isMapping, setIsMapping] = useState(false);
  const [discoveryComplete, setDiscoveryComplete] = useState(false);
  const [classificationComplete, setClassificationComplete] = useState(false);
  const [mappingComplete, setMappingComplete] = useState(false);
  const [crossBorderCount, setCrossBorderCount] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [animatedFlowIndex, setAnimatedFlowIndex] = useState(0);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  useEffect(() => {
    if (mappingComplete && dataFlows.length > 0) {
      const interval = setInterval(() => {
        setAnimatedFlowIndex((prev) => (prev + 1) % dataFlows.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [mappingComplete, dataFlows.length]);

  const runDiscovery = async () => {
    setIsScanning(true);
    setLogs([]);
    addLog("Initiating system discovery scan...");
    addLog("Connecting to network infrastructure...");

    for (let i = 0; i < systems.length; i++) {
      const system = systems[i];

      setSystems((prev) =>
        prev.map((s, idx) => (idx === i ? { ...s, status: "scanning", scanProgress: 0 } : s)),
      );

      addLog(`Scanning ${system.name}...`);

      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise((r) => setTimeout(r, 150));
        setSystems((prev) =>
          prev.map((s, idx) => (idx === i ? { ...s, scanProgress: progress } : s)),
        );
      }

      const recordCount = Math.floor(Math.random() * 500000) + 50000;
      const piiFound = getRandomPIITypes();

      setSystems((prev) =>
        prev.map((s, idx) =>
          idx === i
            ? { ...s, status: "discovered", recordCount, piiTypes: piiFound, scanProgress: 100 }
            : s,
        ),
      );

      addLog(` Found ${recordCount.toLocaleString()} records with PII: ${piiFound.join(", ")}`);
      await new Promise((r) => setTimeout(r, 200));
    }

    addLog("System discovery complete. Ready for PII classification.");
    setIsScanning(false);
    setDiscoveryComplete(true);
    toast({
      title: "Discovery Complete",
      description: `Found${systems.length}data systems with PII data`,
    });
  };

  const runClassification = async () => {
    setIsClassifying(true);
    setActivePhase("classification");
    addLog("Starting PII classification analysis...");

    const updatedPII = [...piiTypes];

    for (let i = 0; i < updatedPII.length; i++) {
      addLog(`Classifying ${updatedPII[i].type}...`);
      await new Promise((r) => setTimeout(r, 400));

      const matchingSystems = systems.filter((s) =>
        s.piiTypes?.some((p) =>
          p.toLowerCase().includes(updatedPII[i].type.toLowerCase().split(" ")[0]),
        ),
      );

      updatedPII[i] = {
        ...updatedPII[i],
        count: Math.floor(Math.random() * 100000) + 10000,
        systems: matchingSystems.map((s) => s.name),
      };

      setDiscoveredPII([...updatedPII]);
      addLog(
        ` ${updatedPII[i].type}: ${updatedPII[i].count.toLocaleString()} instances in ${matchingSystems.length} systems`,
      );
    }

    setSystems((prev) =>
      prev.map((s) => ({
        ...s,
        status: "classified",
        classification: getSystemClassification(s.piiTypes || []),
      })),
    );

    addLog("Classification complete. Ready for flow mapping.");
    setIsClassifying(false);
    setClassificationComplete(true);
    toast({
      title: "Classification Complete",
      description: "All PII types have been classified.",
    });
  };

  const runFlowMapping = async () => {
    setIsMapping(true);
    setActivePhase("mapping");
    addLog("Analyzing data flows between systems...");

    const flows: DataFlow[] = [];
    const flowPairs = [
      { source: "sys-1", target: "sys-3" },
      { source: "sys-2", target: "sys-4" },
      { source: "sys-3", target: "sys-5" },
      { source: "sys-1", target: "sys-6" },
      { source: "sys-4", target: "sys-6" },
      { source: "sys-2", target: "sys-1" },
    ];

    for (const pair of flowPairs) {
      await new Promise((r) => setTimeout(r, 500));

      const sourceSystem = systems.find((s) => s.id === pair.source);
      const targetSystem = systems.find((s) => s.id === pair.target);

      if (sourceSystem && targetSystem) {
        const isCrossBorder = sourceSystem.region !== targetSystem.region;
        const dataTypes = getRandomPIITypes().slice(0, 2);

        const flow: DataFlow = {
          id: `flow-${pair.source}-${pair.target}`,
          sourceId: pair.source,
          targetId: pair.target,
          dataTypes,
          isCrossBorder,
          sourceRegion: sourceSystem.region,
          targetRegion: targetSystem.region,
          animated: false,
        };

        flows.push(flow);
        setDataFlows([...flows]);

        addLog(`Flow detected: ${sourceSystem.name} → ${targetSystem.name}`);
        if (isCrossBorder) {
          addLog(` Cross-border transfer: ${sourceSystem.region} → ${targetSystem.region}`);
          setCrossBorderCount((prev) => prev + 1);
        }
        addLog(` Data types: ${dataTypes.join(", ")}`);
      }
    }

    addLog(
      `Flow mapping complete. ${flows.filter((f) => f.isCrossBorder).length} cross-border transfers detected.`,
    );
    setIsMapping(false);
    setMappingComplete(true);
    toast({
      title: "Flow Mapping Complete",
      description: `Mapped${flows.length}data flows,${flows.filter((f) => f.isCrossBorder).length}cross-border`,
    });
  };

  const handleReset = () => {
    setActivePhase("discovery");
    setSystems(initialSystems);
    setDiscoveredPII(piiTypes);
    setDataFlows([]);
    setIsScanning(false);
    setIsClassifying(false);
    setIsMapping(false);
    setDiscoveryComplete(false);
    setClassificationComplete(false);
    setMappingComplete(false);
    setCrossBorderCount(0);
    setLogs([]);
    setAnimatedFlowIndex(0);
  };

  const getRandomPIITypes = () => {
    const types = ["Email", "Phone", "SSN", "Address", "DOB", "Credit Card"];
    const count = Math.floor(Math.random() * 3) + 2;
    return types.sort(() => 0.5 - Math.random()).slice(0, count);
  };

  const getSystemClassification = (
    piiTypes: string[],
  ): "public" | "internal" | "confidential" | "secret" => {
    if (piiTypes.some((p) => p.toLowerCase().includes("ssn"))) return "secret";
    if (piiTypes.some((p) => p.toLowerCase().includes("credit"))) return "confidential";
    if (piiTypes.length > 2) return "confidential";
    return "internal";
  };

  const getClassificationBadge = (classification: string) => {
    switch (classification) {
      case "secret":
        return (
          <Badge variant="destructive" data-testid={`badge-classification-${classification}`}>
            Secret
          </Badge>
        );
      case "confidential":
        return (
          <Badge
            className="bg-orange-600 text-white"
            data-testid={`badge-classification-${classification}`}
          >
            Confidential
          </Badge>
        );
      case "internal":
        return (
          <Badge variant="secondary" data-testid={`badge-classification-${classification}`}>
            Internal
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" data-testid={`badge-classification-${classification}`}>
            Public
          </Badge>
        );
    }
  };

  const getSystemIcon = (type: string) => {
    switch (type) {
      case "crm":
        return <Users className="h-4 w-4" />;
      case "hr":
        return <Building2 className="h-4 w-4" />;
      case "marketing":
        return <Mail className="h-4 w-4" />;
      case "finance":
        return <CreditCard className="h-4 w-4" />;
      case "analytics":
        return <LayoutGrid className="h-4 w-4" />;
      case "storage":
        return <Database className="h-4 w-4" />;
      default:
        return <Server className="h-4 w-4" />;
    }
  };

  const getRegionColor = (region?: string) => {
    switch (region) {
      case "US":
        return "#3b82f6";
      case "EU":
        return "#22c55e";
      case "APAC":
        return "#f59e0b";
      default:
        return "#6b7280";
    }
  };

  const discoveredCount = systems.filter((s) => s.status !== "pending").length;
  const classifiedCount = systems.filter((s) => s.status === "classified").length;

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
                  Data Inventory & Flow Mapping
                </h1>{" "}
                <p className="text-muted-foreground">
                  Interactive data discovery and flow visualization
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Network className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset
              </Button>{" "}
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
          <Card className={activePhase === "discovery" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Search className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 1: Discovery
                </CardTitle>{" "}
                {discoveryComplete && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                Scan and discover data sources
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {discoveredCount}/{systems.length} systems
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("discovery")}
                  variant={activePhase === "discovery" ? "default" : "outline"}
                  data-testid="button-phase-discovery"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "classification" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Shield className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 2: Classification
                </CardTitle>{" "}
                {classificationComplete && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Classify PII data types</p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {classifiedCount}/{systems.length} classified
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("classification")}
                  variant={activePhase === "classification" ? "default" : "outline"}
                  disabled={!discoveryComplete}
                  data-testid="button-phase-classification"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "mapping" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Workflow className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 3: Flow Mapping
                </CardTitle>{" "}
                {mappingComplete && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                Map data flows between systems
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {dataFlows.length} flows, {crossBorderCount} cross-border
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("mapping")}
                  variant={activePhase === "mapping" ? "default" : "outline"}
                  disabled={!classificationComplete}
                  data-testid="button-phase-mapping"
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
            {activePhase === "discovery" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>System Discovery</CardTitle>{" "}
                      <CardDescription>
                        Scan your infrastructure to discover data
                      </CardDescription>{" "}
                    </div>{" "}
                    <Button
                      onClick={runDiscovery}
                      disabled={isScanning || discoveryComplete}
                      data-testid="button-run-discovery"
                    >
                      {" "}
                      {isScanning ? (
                        <>
                          {" "}
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Scanning...
                        </>
                      ) : discoveryComplete ? (
                        <>
                          {" "}
                          <CheckCircle2 className="h-4 w-4 mr-2" /> Discovery Complete
                        </>
                      ) : (
                        <>
                          {" "}
                          <Play className="h-4 w-4 mr-2" /> Start Discovery
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {systems.map((system) => (
                      <div
                        key={system.id}
                        className="flex items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`system-card-${system.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {" "}
                          <div className="p-2 rounded-md bg-muted">
                            {" "}
                            {getSystemIcon(system.type)}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <div className="font-medium truncate">{system.name}</div>{" "}
                            <div className="text-sm text-muted-foreground flex items-center gap-2">
                              {" "}
                              <Globe className="h-3 w-3" /> {system.region}
                            </div>{" "}
                            {system.status === "scanning" && system.scanProgress !== undefined && (
                              <Progress value={system.scanProgress} className="h-1 mt-2" />
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {" "}
                          {system.recordCount && (
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {system.recordCount.toLocaleString()} records
                            </span>
                          )}
                          {system.status === "pending" && <Badge variant="outline">Pending</Badge>}
                          {system.status === "scanning" && (
                            <Badge variant="secondary">
                              {" "}
                              <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Scanning
                            </Badge>
                          )}
                          {(system.status === "discovered" || system.status === "classified") && (
                            <Badge variant="default">
                              {" "}
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Discovered
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                    {discoveryComplete && (
                      <div className="flex items-center justify-between gap-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-green-600" />{" "}
                          <span className="font-medium">
                            Discovery complete. Ready for classification.
                          </span>{" "}
                        </div>{" "}
                        <Button
                          onClick={runClassification}
                          disabled={isClassifying}
                          data-testid="button-start-classification"
                        >
                          {" "}
                          Start Classification
                          <ArrowRight className="h-4 w-4 ml-2" />{" "}
                        </Button>{" "}
                      </div>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "classification" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>PII Classification</CardTitle>{" "}
                      <CardDescription>
                        Categorize discovered data by sensitivity level
                      </CardDescription>{" "}
                    </div>{" "}
                    {!classificationComplete && !isClassifying && (
                      <Button
                        onClick={runClassification}
                        disabled={isClassifying}
                        data-testid="button-run-classification"
                      >
                        {" "}
                        <Play className="h-4 w-4 mr-2" /> Run Classification
                      </Button>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {discoveredPII.map((pii, index) => (
                      <div
                        key={pii.type}
                        className="flex items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`pii-type-${index}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {" "}
                          <div className="p-2 rounded-md bg-muted">
                            {" "}
                            <pii.icon className="h-4 w-4" />{" "}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <div className="font-medium">{pii.type}</div>{" "}
                            {pii.count > 0 && (
                              <div className="text-sm text-muted-foreground">
                                {" "}
                                {pii.count.toLocaleString()} instances across {pii.systems.length}{" "}
                                systems
                              </div>
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {" "}
                          {getClassificationBadge(pii.classification)}
                        </div>{" "}
                      </div>
                    ))}
                    {classificationComplete && (
                      <div className="flex items-center justify-between gap-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-green-600" />{" "}
                          <span className="font-medium">
                            Classification complete. Ready for flow mapping.
                          </span>{" "}
                        </div>{" "}
                        <Button
                          onClick={runFlowMapping}
                          disabled={isMapping}
                          data-testid="button-start-mapping"
                        >
                          {" "}
                          Start Flow Mapping
                          <ArrowRight className="h-4 w-4 ml-2" />{" "}
                        </Button>{" "}
                      </div>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "mapping" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Data Flow Visualization</CardTitle>{" "}
                      <CardDescription>
                        Visual map of data flows between systems
                      </CardDescription>{" "}
                    </div>{" "}
                    {!mappingComplete && !isMapping && (
                      <Button
                        onClick={runFlowMapping}
                        disabled={isMapping}
                        data-testid="button-run-mapping"
                      >
                        {" "}
                        <Play className="h-4 w-4 mr-2" /> Map Flows
                      </Button>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="border rounded-md p-4 bg-muted/30 mb-4">
                    {" "}
                    <svg
                      viewBox="0 0 600 300"
                      className="w-full h-64"
                      data-testid="svg-flow-diagram"
                    >
                      {" "}
                      <defs>
                        {" "}
                        <marker
                          id="arrowhead"
                          markerWidth="10"
                          markerHeight="7"
                          refX="9"
                          refY="3.5"
                          orient="auto"
                        >
                          {" "}
                          <polygon
                            points="0 0, 10 3.5, 0 7"
                            fill="currentColor"
                            className="text-muted-foreground"
                          />{" "}
                        </marker>{" "}
                        <marker
                          id="arrowhead-active"
                          markerWidth="10"
                          markerHeight="7"
                          refX="9"
                          refY="3.5"
                          orient="auto"
                        >
                          {" "}
                          <polygon points="0 0, 10 3.5, 0 7" fill="#64FFDA" />{" "}
                        </marker>{" "}
                        <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          {" "}
                          <stop offset="0%" stopColor="#64FFDA" stopOpacity="0" />{" "}
                          <stop offset="50%" stopColor="#64FFDA" stopOpacity="1" />{" "}
                          <stop offset="100%" stopColor="#64FFDA" stopOpacity="0" />{" "}
                        </linearGradient>{" "}
                      </defs>{" "}
                      {dataFlows.map((flow, index) => {
                        const source = systemPositions[flow.sourceId];
                        const target = systemPositions[flow.targetId];
                        if (!source || !target) return null;

                        const isActive = index === animatedFlowIndex && mappingComplete;
                        const midX = (source.x + target.x) / 2;
                        const midY = (source.y + target.y) / 2;

                        return (
                          <g key={flow.id} data-testid={`flow-line-${flow.id}`}>
                            {" "}
                            <line
                              x1={source.x + 40}
                              y1={source.y + 20}
                              x2={target.x}
                              y2={target.y + 20}
                              stroke={flow.isCrossBorder ? "#f59e0b" : "#6b7280"}
                              strokeWidth={isActive ? 3 : 2}
                              strokeDasharray={flow.isCrossBorder ? "5,5" : "none"}
                              markerEnd={isActive ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                              className={isActive ? "animate-pulse" : ""}
                              opacity={isActive ? 1 : 0.5}
                            />{" "}
                            {isActive && (
                              <circle r="4" fill="#64FFDA">
                                {" "}
                                <animateMotion
                                  dur="1.5s"
                                  repeatCount="indefinite"
                                  path={`M${source.x + 40},${source.y + 20} L${target.x},${target.y + 20}`}
                                />{" "}
                              </circle>
                            )}
                            {flow.isCrossBorder && (
                              <g transform={`translate(${midX - 8}, ${midY - 20})`}>
                                {" "}
                                <rect
                                  x="-2"
                                  y="-2"
                                  width="20"
                                  height="20"
                                  rx="4"
                                  fill="#f59e0b"
                                  opacity="0.2"
                                />{" "}
                                <text
                                  x="8"
                                  y="10"
                                  textAnchor="middle"
                                  fontSize="10"
                                  fill="#f59e0b"
                                  fontWeight="bold"
                                >
                                  {" "}
                                  CB
                                </text>{" "}
                              </g>
                            )}
                          </g>
                        );
                      })}
                      {systems.map((system) => {
                        const pos = systemPositions[system.id];
                        if (!pos) return null;
                        const isClassified = system.status === "classified";

                        return (
                          <g
                            key={system.id}
                            transform={`translate(${pos.x}, ${pos.y})`}
                            data-testid={`node-${system.id}`}
                          >
                            {" "}
                            <rect
                              x="-10"
                              y="-5"
                              width="100"
                              height="50"
                              rx="8"
                              fill={isClassified ? "hsl(var(--card))" : "hsl(var(--muted))"}
                              stroke={getRegionColor(system.region)}
                              strokeWidth="2"
                              className="transition-all duration-300"
                            />{" "}
                            <text
                              x="40"
                              y="15"
                              textAnchor="middle"
                              fontSize="11"
                              fill="currentColor"
                              className="text-foreground font-medium"
                            >
                              {" "}
                              {system.name.split(" ")[0]}
                            </text>{" "}
                            <text
                              x="40"
                              y="30"
                              textAnchor="middle"
                              fontSize="9"
                              fill="currentColor"
                              className="text-muted-foreground"
                            >
                              {" "}
                              {system.region}
                            </text>{" "}
                            {isClassified && system.classification && (
                              <circle
                                cx="85"
                                cy="0"
                                r="6"
                                fill={
                                  system.classification === "secret"
                                    ? "#dc2626"
                                    : system.classification === "confidential"
                                      ? "#f59e0b"
                                      : system.classification === "internal"
                                        ? "#6b7280"
                                        : "#22c55e"
                                }
                              />
                            )}
                          </g>
                        );
                      })}
                      <g transform="translate(20, 270)">
                        {" "}
                        <text
                          fontSize="10"
                          fill="currentColor"
                          className="text-muted-foreground font-medium"
                        >
                          Legend:
                        </text>{" "}
                        <circle cx="60" cy="-3" r="5" fill="#3b82f6" />{" "}
                        <text
                          x="70"
                          fontSize="9"
                          fill="currentColor"
                          className="text-muted-foreground"
                        >
                          US
                        </text>{" "}
                        <circle cx="100" cy="-3" r="5" fill="#22c55e" />{" "}
                        <text
                          x="110"
                          fontSize="9"
                          fill="currentColor"
                          className="text-muted-foreground"
                        >
                          EU
                        </text>{" "}
                        <circle cx="140" cy="-3" r="5" fill="#f59e0b" />{" "}
                        <text
                          x="150"
                          fontSize="9"
                          fill="currentColor"
                          className="text-muted-foreground"
                        >
                          APAC
                        </text>{" "}
                        <line
                          x1="200"
                          y1="-3"
                          x2="230"
                          y2="-3"
                          stroke="#f59e0b"
                          strokeWidth="2"
                          strokeDasharray="5,5"
                        />{" "}
                        <text
                          x="240"
                          fontSize="9"
                          fill="currentColor"
                          className="text-muted-foreground"
                        >
                          Cross-Border
                        </text>{" "}
                      </g>{" "}
                    </svg>{" "}
                  </div>{" "}
                  {crossBorderCount > 0 && (
                    <div className="flex items-center gap-3 p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-md mb-4">
                      {" "}
                      <AlertTriangle className="h-5 w-5 text-orange-600" />{" "}
                      <div>
                        {" "}
                        <span className="font-medium text-orange-800 dark:text-orange-200">
                          {" "}
                          {crossBorderCount} Cross-Border Transfers Detected
                        </span>{" "}
                        <p className="text-sm text-orange-700 dark:text-orange-300">
                          {" "}
                          These transfers may require additional compliance measures (SCCs, BCRs, or
                          adequacy decisions)
                        </p>{" "}
                      </div>{" "}
                    </div>
                  )}
                  {mappingComplete && (
                    <div className="space-y-3">
                      {" "}
                      <h4 className="font-medium">Detected Data Flows</h4>{" "}
                      {dataFlows.map((flow) => {
                        const source = systems.find((s) => s.id === flow.sourceId);
                        const target = systems.find((s) => s.id === flow.targetId);
                        return (
                          <div
                            key={flow.id}
                            className="flex items-center justify-between gap-4 p-3 border rounded-md"
                            data-testid={`flow-detail-${flow.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-2 text-sm">
                              {" "}
                              <span className="font-medium">{source?.name}</span>{" "}
                              <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
                              <span className="font-medium">{target?.name}</span>{" "}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              {flow.isCrossBorder && (
                                <Badge
                                  variant="outline"
                                  className="text-orange-600 border-orange-300"
                                >
                                  {" "}
                                  <Globe className="h-3 w-3 mr-1" /> {flow.sourceRegion} →{" "}
                                  {flow.targetRegion}
                                </Badge>
                              )}
                              <Badge variant="secondary">{flow.dataTypes.join(", ")}</Badge>{" "}
                            </div>{" "}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <FileText className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-80" data-testid="activity-log">
                  {" "}
                  <div className="space-y-1 font-mono text-xs">
                    {" "}
                    {logs.length === 0 ? (
                      <p className="text-muted-foreground">Waiting for scan to start...</p>
                    ) : (
                      logs.map((log, index) => (
                        <div
                          key={index}
                          className="py-1 border-b border-dashed border-muted last:border-0"
                          data-testid={`log-entry-${index}`}
                        >
                          {" "}
                          {log}
                        </div>
                      ))
                    )}
                  </div>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <CardTitle className="text-lg">Summary</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Systems Discovered</span>{" "}
                    <span className="font-medium" data-testid="summary-systems">
                      {discoveredCount}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">PII Types Found</span>{" "}
                    <span className="font-medium" data-testid="summary-pii-types">
                      {" "}
                      {discoveredPII.filter((p) => p.count > 0).length}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Data Flows</span>{" "}
                    <span className="font-medium" data-testid="summary-flows">
                      {dataFlows.length}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">
                      Cross-Border Transfers
                    </span>{" "}
                    <span
                      className="font-medium text-orange-600"
                      data-testid="summary-cross-border"
                    >
                      {crossBorderCount}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {mappingComplete && (
              <Card>
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-green-600" /> Mapping Complete
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <p className="text-sm text-muted-foreground mb-4">
                    Your data inventory and flow map is
                  </p>{" "}
                  <div className="flex flex-col gap-2">
                    {" "}
                    <Button className="w-full" data-testid="button-export-inventory">
                      {" "}
                      Export Data Inventory
                    </Button>{" "}
                    <Button
                      variant="outline"
                      className="w-full"
                      data-testid="button-run-assessment"
                    >
                      {" "}
                      Run Compliance Assessment
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
