import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import {
  Database,
  Server,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Shield,
  User,
  FileText,
  Link2,
  Zap,
  AlertTriangle,
  Search,
  Download,
  Mail,
} from "lucide-react";

interface DataSource {
  id: string;
  name: string;
  type: "postgresql" | "mysql" | "mongodb" | "salesforce" | "hubspot" | "s3";
  status: "pending" | "testing" | "connected" | "failed";
  host: string;
  recordCount?: number;
  piiFields?: string[];
  testProgress?: number;
}

interface DsarDataMatch {
  sourceId: string;
  sourceName: string;
  tableOrCollection: string;
  matchedRecords: number;
  piiTypes: string[];
  status: "pending" | "searching" | "found" | "extracted";
}

const initialDataSources: DataSource[] = [
  {
    id: "ds-1",
    name: "Customer CRM Database",
    type: "postgresql",
    status: "pending",
    host: "crm-db.acme-corp.internal:5432",
    recordCount: 2_450_000,
    piiFields: ["email", "full_name", "phone", "address", "ssn_hash"],
  },
  {
    id: "ds-2",
    name: "HR Management System",
    type: "mysql",
    status: "pending",
    host: "hr-mysql.acme-corp.internal:3306",
    recordCount: 12_500,
    piiFields: ["employee_email", "name", "dob", "salary", "bank_account"],
  },
  {
    id: "ds-3",
    name: "Marketing Analytics",
    type: "mongodb",
    status: "pending",
    host: "analytics-mongo.acme-corp.internal:27017",
    recordCount: 8_900_000,
    piiFields: ["user_id", "ip_address", "device_fingerprint", "location"],
  },
  {
    id: "ds-4",
    name: "Salesforce CRM",
    type: "salesforce",
    status: "pending",
    host: "acme-corp.salesforce.com",
    recordCount: 890_000,
    piiFields: ["Contact.Email", "Lead.Phone", "Account.BillingAddress"],
  },
  {
    id: "ds-5",
    name: "HubSpot Marketing",
    type: "hubspot",
    status: "pending",
    host: "api.hubapi.com",
    recordCount: 1_200_000,
    piiFields: ["email", "firstname", "lastname", "company"],
  },
  {
    id: "ds-6",
    name: "Document Storage",
    type: "s3",
    status: "pending",
    host: "s3://acme-corp-documents",
    recordCount: 450_000,
    piiFields: ["file_metadata", "customer_contracts", "signed_forms"],
  },
];

const dsarRequest = {
  id: "DSAR-2024-0892",
  requesterName: "Sarah Mitchell",
  requesterEmail: "sarah.mitchell@email.com",
  requestType: "Data Access Request",
  jurisdiction: "GDPR",
  deadline: "30 days",
  submittedAt: "2024-12-20T10:30:00Z",
};

export default function SystemsIntegrationDemo() {
  const [activePhase, setActivePhase] = useState<"testing" | "implementation" | "connections">(
    "testing",
  );
  const [dataSources, setDataSources] = useState<DataSource[]>(initialDataSources);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [dsarMatches, setDsarMatches] = useState<DsarDataMatch[]>([]);
  const [isSearchingDsar, setIsSearchingDsar] = useState(false);
  const [dataExtractionProgress, setDataExtractionProgress] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const handleDownloadPackage = () => {
    addLog("Downloading DSAR response package...");
    toast({
      title: "Package Downloaded",
      description: `DSAR response package for${dsarRequest.id}has been`,
    });
    addLog("Download complete: DSAR_Response_Package.zip");
  };

  const handleSendToRequester = () => {
    addLog(`Sending DSAR response to ${dsarRequest.requesterEmail}...`);
    toast({
      title: "Response Sent",
      description: `DSAR response has been sent to${dsarRequest.requesterEmail}`,
    });
    addLog("Email sent successfully.");
  };

  const runConnectionTests = async () => {
    setIsRunningTests(true);
    setLogs([]);
    setDsarMatches([]);
    setDataExtractionProgress(0);
    addLog("Starting connection tests for all data sources...");

    let successCount = 0;
    const updatedSources = [...initialDataSources];

    for (let i = 0; i < updatedSources.length; i++) {
      const source = updatedSources[i];

      setDataSources((prev) =>
        prev.map((s, idx) => (idx === i ? { ...s, status: "testing", testProgress: 0 } : s)),
      );

      addLog(`Testing connection to ${source.name}...`);

      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise((r) => setTimeout(r, 150));
        setDataSources((prev) =>
          prev.map((s, idx) => (idx === i ? { ...s, testProgress: progress } : s)),
        );
      }

      const success = Math.random() > 0.15;
      if (success) successCount++;

      updatedSources[i] = {
        ...source,
        status: success ? "connected" : "failed",
        testProgress: 100,
      };
      setDataSources([...updatedSources]);

      if (success) {
        addLog(
          `Connected to ${source.name} - Found ${source.recordCount?.toLocaleString()} records`,
        );
        addLog(` PII fields detected: ${source.piiFields?.join(", ")}`);
      } else {
        addLog(`Failed to connect to ${source.name} - Connection timeout`);
      }

      await new Promise((r) => setTimeout(r, 300));
    }

    addLog(
      `Connection testing complete: ${successCount}/${updatedSources.length} sources connected`,
    );
    setIsRunningTests(false);
  };

  const retryConnection = async (sourceId: string) => {
    const sourceIdx = dataSources.findIndex((s) => s.id === sourceId);
    if (sourceIdx === -1) return;

    const source = dataSources[sourceIdx];
    addLog(`Retrying connection to ${source.name}...`);

    setDataSources((prev) =>
      prev.map((s, idx) => (idx === sourceIdx ? { ...s, status: "testing", testProgress: 0 } : s)),
    );

    for (let progress = 0; progress <= 100; progress += 25) {
      await new Promise((r) => setTimeout(r, 200));
      setDataSources((prev) =>
        prev.map((s, idx) => (idx === sourceIdx ? { ...s, testProgress: progress } : s)),
      );
    }

    setDataSources((prev) =>
      prev.map((s, idx) =>
        idx === sourceIdx ? { ...s, status: "connected", testProgress: 100 } : s,
      ),
    );

    addLog(`connected to ${source.name}`);
  };

  const searchForDsarData = async () => {
    setIsSearchingDsar(true);
    setDsarMatches([]);
    setDataExtractionProgress(0);
    addLog(`Starting DSAR search for: ${dsarRequest.requesterEmail}`);

    const connectedSources = dataSources.filter((s) => s.status === "connected");
    const newMatches: DsarDataMatch[] = [];

    for (const source of connectedSources) {
      addLog(`Searching ${source.name} for data subject...`);

      const match: DsarDataMatch = {
        sourceId: source.id,
        sourceName: source.name,
        tableOrCollection: getTableName(source.type),
        matchedRecords: 0,
        piiTypes: [],
        status: "searching",
      };

      newMatches.push(match);
      setDsarMatches([...newMatches]);

      await new Promise((r) => setTimeout(r, 800));

      const found = Math.random() > 0.3;
      if (found) {
        const recordCount = Math.floor(Math.random() * 50) + 1;
        const piiTypes = source.piiFields?.slice(0, Math.floor(Math.random() * 3) + 2) || [];

        setDsarMatches((prev) =>
          prev.map((m) =>
            m.sourceId === source.id
              ? { ...m, matchedRecords: recordCount, piiTypes, status: "found" }
              : m,
          ),
        );

        addLog(` Found ${recordCount} records in ${source.name}`);
      } else {
        setDsarMatches((prev) =>
          prev.map((m) =>
            m.sourceId === source.id ? { ...m, status: "found", matchedRecords: 0 } : m,
          ),
        );
        addLog(` No matching records in ${source.name}`);
      }
    }

    setIsSearchingDsar(false);
    addLog(`DSAR search complete. Ready for data extraction.`);
  };

  const extractAndPackageData = async () => {
    setIsExtracting(true);
    setDataExtractionProgress(0);
    addLog("Starting data extraction and packaging...");

    const matchesWithData = dsarMatches.filter((m) => m.matchedRecords > 0);
    const progressPerSource = 100 / (matchesWithData.length + 2);
    let currentProgress = 0;

    for (const match of matchesWithData) {
      addLog(`Extracting data from ${match.sourceName}...`);

      setDsarMatches((prev) =>
        prev.map((m) => (m.sourceId === match.sourceId ? { ...m, status: "extracted" } : m)),
      );

      currentProgress += progressPerSource;
      setDataExtractionProgress(currentProgress);
      await new Promise((r) => setTimeout(r, 600));

      addLog(` Extracted ${match.matchedRecords} records (${match.piiTypes.join(", ")})`);
    }

    addLog("Applying data redaction rules...");
    currentProgress += progressPerSource;
    setDataExtractionProgress(currentProgress);
    await new Promise((r) => setTimeout(r, 500));

    addLog("Generating DSAR response package...");
    setDataExtractionProgress(100);
    await new Promise((r) => setTimeout(r, 400));

    addLog("DSAR response package ready for review and delivery.");
    setIsExtracting(false);
  };

  const getTableName = (type: string): string => {
    const tables: Record<string, string> = {
      postgresql: "customers, orders, profiles",
      mysql: "employees, payroll, benefits",
      mongodb: "user_events, sessions",
      salesforce: "Contact, Lead, Account",
      hubspot: "contacts, deals",
      s3: "contracts/, forms/",
    };
    return tables[type] || "unknown";
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case "postgresql":
      case "mysql":
        return <Database className="h-5 w-5" />;
      case "mongodb":
        return <Server className="h-5 w-5" />;
      case "salesforce":
      case "hubspot":
        return <Link2 className="h-5 w-5" />;
      case "s3":
        return <FileText className="h-5 w-5" />;
      default:
        return <Database className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" /> Failed
          </Badge>
        );
      case "testing":
        return (
          <Badge variant="secondary">
            <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Testing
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

  const connectedCount = dataSources.filter((s) => s.status === "connected").length;
  const totalRecordsFound = dsarMatches.reduce((acc, m) => acc + m.matchedRecords, 0);

  return (
    <div className="min-h-screen bg-background">
      {" "}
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
                asChild
                data-testid="button-back"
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
                  Systems Integration Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  Multi-database DSAR workflow demonstration
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Shield className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {" "}
          <Card className={activePhase === "testing" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Zap className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 1: Testing
                </CardTitle>{" "}
                {connectedCount === dataSources.length && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                Test connections to all data sources
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {connectedCount}/{dataSources.length} connected
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("testing")}
                  variant={activePhase === "testing" ? "default" : "outline"}
                  data-testid="button-phase-testing"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "implementation" ? "ring-2 ring-primary" : ""}>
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
                  Phase 2: Implementation
                </CardTitle>{" "}
                {dsarMatches.length > 0 &&
                  dsarMatches.every((m) => m.status === "found" || m.status === "extracted") && (
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                DSAR data discovery across systems
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">{totalRecordsFound} records found</span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("implementation")}
                  variant={activePhase === "implementation" ? "default" : "outline"}
                  disabled={connectedCount === 0}
                  data-testid="button-phase-implementation"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "connections" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Download className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Phase 3: Final Connections
                </CardTitle>{" "}
                {dataExtractionProgress === 100 && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                {" "}
                Extract, package, and deliver response
              </p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">{dataExtractionProgress}% complete</span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("connections")}
                  variant={activePhase === "connections" ? "default" : "outline"}
                  disabled={dsarMatches.length === 0}
                  data-testid="button-phase-connections"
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
            {activePhase === "testing" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Connection Testing</CardTitle>{" "}
                      <CardDescription>
                        Test and verify connections to all client
                      </CardDescription>{" "}
                    </div>{" "}
                    <Button
                      onClick={runConnectionTests}
                      disabled={isRunningTests}
                      data-testid="button-run-tests"
                    >
                      {" "}
                      {isRunningTests ? (
                        <>
                          {" "}
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Testing...
                        </>
                      ) : (
                        <>
                          {" "}
                          <Play className="h-4 w-4 mr-2" /> Run All Tests
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {dataSources.map((source) => (
                      <div
                        key={source.id}
                        className="flex items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`datasource-${source.id}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {" "}
                          <div className="p-2 rounded-md bg-muted">
                            {" "}
                            {getSourceIcon(source.type)}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <div className="font-medium truncate">{source.name}</div>{" "}
                            <div className="text-sm text-muted-foreground truncate">
                              {source.host}
                            </div>{" "}
                            {source.status === "testing" && source.testProgress !== undefined && (
                              <Progress value={source.testProgress} className="h-1 mt-2" />
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {" "}
                          {source.status === "connected" && (
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {source.recordCount?.toLocaleString()} records
                            </span>
                          )}
                          {getStatusBadge(source.status)}
                          {source.status === "failed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => retryConnection(source.id)}
                              data-testid={`button-retry-${source.id}`}
                            >
                              {" "}
                              Retry
                            </Button>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                  {connectedCount > 0 && !isRunningTests && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        {" "}
                        <CheckCircle2 className="h-5 w-5" />{" "}
                        <span className="font-medium">
                          {" "}
                          {connectedCount} of {dataSources.length} data sources connected
                        </span>{" "}
                      </div>{" "}
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {" "}
                        Ready to proceed to DSAR implementation phase.
                      </p>{" "}
                      <Button
                        className="mt-3"
                        onClick={() => setActivePhase("implementation")}
                        data-testid="button-proceed-implementation"
                      >
                        {" "}
                        Proceed to Implementation
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Button>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "implementation" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>DSAR Data Discovery</CardTitle>{" "}
                      <CardDescription>
                        Search for data subject across all connected
                      </CardDescription>{" "}
                    </div>{" "}
                    <Button
                      onClick={searchForDsarData}
                      disabled={isSearchingDsar || connectedCount === 0}
                      data-testid="button-search-dsar"
                    >
                      {" "}
                      {isSearchingDsar ? (
                        <>
                          {" "}
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Searching...
                        </>
                      ) : (
                        <>
                          {" "}
                          <Search className="h-4 w-4 mr-2" /> Search All Sources
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="mb-6 p-4 bg-muted rounded-md">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="p-2 rounded-full bg-primary/10">
                        {" "}
                        <User className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <div className="font-medium">DSAR Request: {dsarRequest.id}</div>{" "}
                        <div className="text-sm text-muted-foreground mt-1">
                          {" "}
                          <div>Requester: {dsarRequest.requesterName}</div>{" "}
                          <div>Email: {dsarRequest.requesterEmail}</div>{" "}
                          <div>
                            Type: {dsarRequest.requestType} ({dsarRequest.jurisdiction})
                          </div>{" "}
                          <div>Deadline: {dsarRequest.deadline}</div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  {dsarMatches.length > 0 ? (
                    <div className="space-y-3">
                      {" "}
                      {dsarMatches.map((match) => (
                        <div
                          key={match.sourceId}
                          className="flex items-center justify-between gap-4 p-4 border rounded-md"
                          data-testid={`dsar-match-${match.sourceId}`}
                        >
                          {" "}
                          <div className="flex-1 min-w-0">
                            {" "}
                            <div className="font-medium">{match.sourceName}</div>{" "}
                            <div className="text-sm text-muted-foreground">
                              {" "}
                              Tables: {match.tableOrCollection}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-3 flex-shrink-0">
                            {" "}
                            {match.status === "searching" ? (
                              <Badge variant="secondary">
                                {" "}
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Searching
                              </Badge>
                            ) : match.matchedRecords > 0 ? (
                              <>
                                {" "}
                                <div className="text-right">
                                  {" "}
                                  <div className="font-medium text-green-600">
                                    {match.matchedRecords} records
                                  </div>{" "}
                                  <div className="text-xs text-muted-foreground">
                                    {" "}
                                    {match.piiTypes.join(", ")}
                                  </div>{" "}
                                </div>{" "}
                                <Badge variant="default" className="bg-green-600">
                                  {" "}
                                  <CheckCircle2 className="h-3 w-3 mr-1" /> Found
                                </Badge>{" "}
                              </>
                            ) : (
                              <Badge variant="outline">No data</Badge>
                            )}
                          </div>{" "}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      {" "}
                      <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                      <p>
                        Click &ldquo;Search All Sources&rdquo; to find data subject records
                      </p>{" "}
                    </div>
                  )}
                  {dsarMatches.length > 0 && !isSearchingDsar && totalRecordsFound > 0 && (
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
                        {" "}
                        <CheckCircle2 className="h-5 w-5" />{" "}
                        <span className="font-medium">
                          {" "}
                          Found {totalRecordsFound} records across{" "}
                          {dsarMatches.filter((m) => m.matchedRecords > 0).length} systems
                        </span>{" "}
                      </div>{" "}
                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        {" "}
                        Ready to extract and package data for DSAR response.
                      </p>{" "}
                      <Button
                        className="mt-3"
                        onClick={() => setActivePhase("connections")}
                        data-testid="button-proceed-connections"
                      >
                        {" "}
                        Proceed to Final Connections
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Button>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "connections" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Data Extraction & Delivery</CardTitle>{" "}
                      <CardDescription>Extract, redact, and package data</CardDescription>{" "}
                    </div>{" "}
                    <Button
                      onClick={extractAndPackageData}
                      disabled={
                        isExtracting || totalRecordsFound === 0 || dataExtractionProgress === 100
                      }
                      data-testid="button-extract-data"
                    >
                      {" "}
                      {isExtracting ? (
                        <>
                          {" "}
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Extracting...
                        </>
                      ) : dataExtractionProgress === 100 ? (
                        <>
                          {" "}
                          <CheckCircle2 className="h-4 w-4 mr-2" /> Complete
                        </>
                      ) : (
                        <>
                          {" "}
                          <Download className="h-4 w-4 mr-2" /> Extract & Package
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {dataExtractionProgress > 0 && (
                    <div className="mb-6">
                      {" "}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {" "}
                        <span className="text-sm font-medium">Extraction Progress</span>{" "}
                        <span className="text-sm text-muted-foreground">
                          {Math.round(dataExtractionProgress)}%
                        </span>{" "}
                      </div>{" "}
                      <Progress value={dataExtractionProgress} className="h-2" />{" "}
                    </div>
                  )}
                  <div className="space-y-3">
                    {" "}
                    {dsarMatches
                      .filter((m) => m.matchedRecords > 0)
                      .map((match) => (
                        <div
                          key={match.sourceId}
                          className="flex items-center justify-between gap-4 p-4 border rounded-md"
                          data-testid={`extraction-${match.sourceId}`}
                        >
                          {" "}
                          <div className="flex-1">
                            {" "}
                            <div className="font-medium">{match.sourceName}</div>{" "}
                            <div className="text-sm text-muted-foreground">
                              {" "}
                              {match.matchedRecords} records - {match.piiTypes.join(", ")}
                            </div>{" "}
                          </div>{" "}
                          <Badge variant={match.status === "extracted" ? "default" : "outline"}>
                            {" "}
                            {match.status === "extracted" ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Extracted
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3 mr-1" /> Pending
                              </>
                            )}
                          </Badge>{" "}
                        </div>
                      ))}
                  </div>{" "}
                  {dataExtractionProgress === 100 && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        {" "}
                        <CheckCircle2 className="h-5 w-5" />{" "}
                        <span className="font-medium">DSAR Response Package Ready</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {" "}
                        All data has been extracted, redacted, and packaged. Ready for review and
                        delivery.
                      </p>{" "}
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {" "}
                        <Button
                          onClick={handleDownloadPackage}
                          data-testid="button-download-package"
                        >
                          {" "}
                          <Download className="h-4 w-4 mr-2" /> Download Package
                        </Button>{" "}
                        <Button
                          variant="outline"
                          onClick={handleSendToRequester}
                          data-testid="button-send-response"
                        >
                          {" "}
                          <Mail className="h-4 w-4 mr-2" /> Send to Requester
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  )}
                  {totalRecordsFound === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      {" "}
                      <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                      <p>No data found. Complete Phase 2 first.</p>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div>
            {" "}
            <Card className="sticky top-6">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Activity Log</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[400px]">
                  {" "}
                  {logs.length > 0 ? (
                    <div className="space-y-2 font-mono text-xs">
                      {" "}
                      {logs.map((log, i) => (
                        <div
                          key={i}
                          className="text-muted-foreground"
                          data-testid={`log-entry-${i}`}
                        >
                          {" "}
                          {log}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground text-sm py-8">
                      {" "}
                      Activity logs will appear here
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
