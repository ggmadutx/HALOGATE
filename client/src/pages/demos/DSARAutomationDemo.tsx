/**
 * DSAR Automation Demo (Client-Side Simulation)
 *
 * This is an interactive demo/simulation that runs entirely in the browser.
 * All DSAR request data, discovery results, and workflow state are local
 * and will be lost on page refresh. In production, DSAR requests would be
 * persisted to the database and tracked through the full lifecycle with
 * automated notifications, deadline tracking, and audit logging.
 */
import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle,
  Shield,
  Search,
  User,
  Play,
  Loader2,
  XCircle,
  Terminal,
  FileText,
  Mail,
  Clock,
  Database,
  Eye,
  Download,
  Lock,
  RefreshCw,
  CheckSquare,
  AlertCircle,
  Send,
  Inbox,
  UserCheck,
  FolderSearch,
  FileOutput,
  ShieldCheck,
  History,
} from "lucide-react";
import { DEMO_STEPS, REQUEST_TYPES, JURISDICTIONS, CONNECTED_SYSTEMS } from "./dsar-demo-data";
import type { DSARStep, DSARRequest, DiscoveredData } from "./dsar-demo-data";

function CodeBlock({ data, title }: { data: any; title?: string }) {
  return (
    <div className="rounded-md bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 overflow-hidden">
      {" "}
      {title && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
          {" "}
          <Terminal className="h-3 w-3 text-emerald-400" />{" "}
          <span className="text-xs font-mono text-zinc-400">{title}</span>{" "}
        </div>
      )}
      <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed">
        {" "}
        {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
      </pre>{" "}
    </div>
  );
}

function StepIndicator({
  step,
  currentStep,
  status,
}: {
  step: number;
  currentStep: number;
  status: DSARStep["status"];
}) {
  const isActive = step === currentStep;
  const isCompleted = status === "completed";
  const isError = status === "error";
  const needsReview = status === "requires_review";

  return (
    <div
      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-all ${
        isError
          ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/50"
          : needsReview
            ? "bg-yellow-500/20 text-yellow-400 ring-2 ring-yellow-500/50"
            : isCompleted
              ? "bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/50"
              : isActive
                ? "bg-primary/20 text-primary ring-2 ring-primary/50 animate-pulse"
                : "bg-zinc-800 text-zinc-500"
      }`}
    >
      {" "}
      {isError ? (
        <XCircle className="h-4 w-4" />
      ) : needsReview ? (
        <Eye className="h-4 w-4" />
      ) : isCompleted ? (
        <CheckCircle className="h-4 w-4" />
      ) : status === "in_progress" ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        step
      )}
    </div>
  );
}

export default function DSARAutomationDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<DSARStep[]>(DEMO_STEPS.map((s) => ({ ...s })));
  const [isProcessing, setIsProcessing] = useState(false);
  const [dsarRequest, setDsarRequest] = useState<DSARRequest | null>(null);
  const [discoveredData, setDiscoveredData] = useState<DiscoveredData[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [showResponsePackage, setShowResponsePackage] = useState(false);

  const [formData, setFormData] = useState({
    requestorName: "Emma Thompson",
    requestorEmail: "emma.thompson@example.com",
    requestType: "access" as const,
    jurisdiction: "gdpr",
    additionalInfo:
      "I would like to receive all data you have stored about me, including any marketing preferences and communication history.",
  });

  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const updateStep = (stepNum: number, updates: Partial<DSARStep>) => {
    setSteps((prev) => prev.map((s) => (s.step === stepNum ? { ...s, ...updates } : s)));
  };

  const simulateDelay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const runDSARWorkflow = async () => {
    setIsProcessing(true);
    setLogs([]);
    setDiscoveredData([]);
    setShowResponsePackage(false);

    const requestId = `DSAR-${Date.now().toString(36).toUpperCase()}`;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 30);

    try {
      updateStep(1, { status: "in_progress" });
      setCurrentStep(1);
      addLog("Initiating DSAR intake workflow...");
      addLog(`Request ID: ${requestId}`);
      addLog(`Requestor: ${formData.requestorName} <${formData.requestorEmail}>`);
      addLog(`Request Type: ${REQUEST_TYPES.find((r) => r.id === formData.requestType)?.name}`);
      addLog(`Jurisdiction: ${JURISDICTIONS.find((j) => j.id === formData.jurisdiction)?.name}`);
      await simulateDelay(800);
      addLog("Request validated and logged in compliance database");

      const request: DSARRequest = {
        id: requestId,
        requestorName: formData.requestorName,
        requestorEmail: formData.requestorEmail,
        requestType: formData.requestType,
        jurisdiction: formData.jurisdiction,
        submittedAt: new Date().toISOString(),
        deadline: deadline.toISOString(),
        status: "In Progress",
      };
      setDsarRequest(request);
      updateStep(1, { status: "completed" });

      updateStep(2, { status: "in_progress" });
      setCurrentStep(2);
      addLog("Initiating identity verification...");
      await simulateDelay(500);
      addLog("Sending verification email to requestor...");
      await simulateDelay(400);
      addLog("Email delivered - awaiting confirmation");
      await simulateDelay(600);
      addLog("Simulating: Verification link clicked");
      await simulateDelay(400);
      addLog("Generating one-time verification code...");
      await simulateDelay(300);
      addLog("Code validated - identity confirmed");
      addLog(`Identity confidence score: 98.5%`);
      updateStep(2, { status: "completed" });

      updateStep(3, { status: "in_progress" });
      setCurrentStep(3);
      addLog("Starting automated data discovery across connected systems...");

      const discovered: DiscoveredData[] = [];
      for (const system of CONNECTED_SYSTEMS) {
        await simulateDelay(400);
        addLog(`Scanning ${system.name}...`);
        await simulateDelay(300);
        const recordCount = Math.floor(Math.random() * 200) + 10;
        addLog(`Found ${recordCount} records in ${system.name}`);
        discovered.push({
          system: system.name,
          dataTypes: system.dataTypes,
          recordCount,
          status: "found",
        });
        setDiscoveredData([...discovered]);
      }
      addLog(`Discovery complete - found data in ${CONNECTED_SYSTEMS.length} systems`);
      updateStep(3, { status: "completed" });

      updateStep(4, { status: "in_progress" });
      setCurrentStep(4);
      addLog("Aggregating data from all sources...");
      await simulateDelay(600);
      addLog("Normalizing data formats (JSON, CSV, XML → unified schema)");
      await simulateDelay(500);
      addLog("Correlating records using identity graph...");
      await simulateDelay(400);
      addLog("De-duplicating overlapping records...");
      await simulateDelay(400);
      const totalRecords = discovered.reduce((sum, d) => sum + d.recordCount, 0);
      addLog(
        `Aggregation complete: ${totalRecords} records from ${CONNECTED_SYSTEMS.length} systems`,
      );
      updateStep(4, { status: "completed" });

      updateStep(5, { status: "in_progress" });
      setCurrentStep(5);
      addLog("Applying automated redaction rules...");
      await simulateDelay(400);
      addLog("Redacting third-party PII (GDPR Art. 15(4))");
      await simulateDelay(300);
      addLog("Masking internal user IDs and system identifiers");
      await simulateDelay(300);
      addLog("Removing trade secrets and proprietary information");
      await simulateDelay(300);
      addLog("Flagging items requiring manual review: 3");
      await simulateDelay(400);
      addLog("Auto-approving standard redactions: 47");
      addLog("Review complete - all redactions applied");
      updateStep(5, { status: "completed" });

      updateStep(6, { status: "in_progress" });
      setCurrentStep(6);
      addLog("Generating response package...");
      await simulateDelay(500);
      addLog("Creating PDF summary report...");
      await simulateDelay(400);
      addLog("Packaging data exports (JSON, CSV)...");
      await simulateDelay(400);
      addLog("Applying AES-256 encryption to package...");
      await simulateDelay(300);
      addLog("Generating secure download link (expires in 7 days)...");
      await simulateDelay(300);
      addLog("Sending delivery notification to requestor...");
      await simulateDelay(400);
      addLog("DSAR fulfilled successfully!");
      setShowResponsePackage(true);
      updateStep(6, { status: "completed" });

      toast({
        title: "DSAR Complete",
        description: `Request${requestId}fulfilled within SLA`,
      });
    } catch (error) {
      addLog(`Error: ${error}`);
      toast({
        title: "DSAR Processing Failed",
        description: "An error occurred during request processing",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const resetDemo = () => {
    setCurrentStep(0);
    setSteps(DEMO_STEPS.map((s) => ({ ...s })));
    setDsarRequest(null);
    setDiscoveredData([]);
    setShowResponsePackage(false);
    setLogs([]);
  };

  const getDeadlineDays = () => {
    const jurisdiction = JURISDICTIONS.find((j) => j.id === formData.jurisdiction);
    return jurisdiction?.deadline || 30;
  };

  return (
    <div className="min-h-screen bg-background" data-testid="dsar-automation-demo">
      {" "}
      <SampleDataBanner
        message="This demo simulates DSAR processing. No real personal data is accessed."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="p-6 max-w-7xl mx-auto">
        {" "}
        <div className="flex items-center justify-between mb-6">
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
              <h1 className="text-2xl font-bold flex items-center gap-3" data-testid="page-title">
                {" "}
                <Inbox className="h-8 w-8 text-primary" /> DSAR Automation
              </h1>{" "}
              <p className="text-muted-foreground mt-1">
                Automate Data Subject Access Requests with
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Button variant="outline" onClick={resetDemo} data-testid="button-reset">
              {" "}
              <RefreshCw className="mr-2 h-4 w-4" /> Reset Demo
            </Button>{" "}
            <Button data-testid="button-schedule-demo" asChild>
              <Link href="/request-demo">
                {" "}
                <Calendar className="mr-2 h-4 w-4" /> Schedule Demo
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mb-8 overflow-x-auto">
          {" "}
          <div className="flex items-center gap-2 min-w-max">
            {" "}
            {steps.map((step, idx) => (
              <div key={step.step} className="flex items-center">
                {" "}
                <div className="flex flex-col items-center">
                  {" "}
                  <StepIndicator
                    step={step.step}
                    currentStep={currentStep}
                    status={step.status}
                  />{" "}
                  <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap max-w-[80px] truncate">
                    {" "}
                    {step.name}
                  </span>{" "}
                </div>{" "}
                {idx < steps.length - 1 && (
                  <ArrowRight
                    className={`h-4 w-4 mx-2 ${step.status === "completed" ? "text-emerald-500" : "text-zinc-600"}`}
                  />
                )}
              </div>
            ))}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {currentStep === 0 && (
              <Card data-testid="card-request-intake">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <User className="h-5 w-5" /> Submit DSAR Request
                  </CardTitle>{" "}
                  <CardDescription>
                    Simulate a data subject access request intake
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Requestor Name</Label>{" "}
                      <Input
                        value={formData.requestorName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, requestorName: e.target.value }))
                        }
                        placeholder="Full name"
                        data-testid="input-requestor-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Requestor Email</Label>{" "}
                      <Input
                        value={formData.requestorEmail}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, requestorEmail: e.target.value }))
                        }
                        placeholder="email@example.com"
                        type="email"
                        data-testid="input-requestor-email"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Request Type</Label>{" "}
                      <Select
                        value={formData.requestType}
                        onValueChange={(v: any) =>
                          setFormData((prev) => ({ ...prev, requestType: v }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-request-type">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {REQUEST_TYPES.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {" "}
                              <div className="flex flex-col">
                                {" "}
                                <span>{type.name}</span>{" "}
                                <span className="text-xs text-muted-foreground">
                                  {type.regulation}
                                </span>{" "}
                              </div>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Jurisdiction</Label>{" "}
                      <Select
                        value={formData.jurisdiction}
                        onValueChange={(v) => setFormData((prev) => ({ ...prev, jurisdiction: v }))}
                      >
                        {" "}
                        <SelectTrigger data-testid="select-jurisdiction">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {JURISDICTIONS.map((j) => (
                            <SelectItem key={j.id} value={j.id}>
                              {" "}
                              <span className="flex items-center gap-2">
                                {" "}
                                {j.name}
                                <Badge variant="outline" className="text-xs">
                                  {j.deadline} days
                                </Badge>{" "}
                              </span>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Additional Information</Label>{" "}
                    <Textarea
                      value={formData.additionalInfo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, additionalInfo: e.target.value }))
                      }
                      placeholder="Provide any additional context for your request..."
                      rows={3}
                      data-testid="textarea-additional-info"
                    />{" "}
                  </div>{" "}
                  <Card className="bg-muted/30">
                    {" "}
                    <CardContent className="pt-4">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <Clock className="h-5 w-5 text-primary mt-0.5" />{" "}
                        <div>
                          {" "}
                          <p className="font-medium text-sm">Response Deadline</p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {
                              REQUEST_TYPES.find((r) => r.id === formData.requestType)?.name
                            } under{" "}
                            {JURISDICTIONS.find((j) => j.id === formData.jurisdiction)?.name} must
                            be fulfilled within <strong>{getDeadlineDays()} days</strong>{" "}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Button
                    onClick={runDSARWorkflow}
                    disabled={isProcessing || !formData.requestorEmail}
                    className="w-full"
                    data-testid="button-submit-dsar"
                  >
                    {" "}
                    {isProcessing ? (
                      <>
                        {" "}
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing DSAR...
                      </>
                    ) : (
                      <>
                        {" "}
                        <Play className="mr-2 h-4 w-4" /> Submit & Process DSAR
                      </>
                    )}
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {currentStep > 0 && currentStep < 6 && !showResponsePackage && (
              <Card data-testid="card-processing">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />{" "}
                    {steps[currentStep - 1]?.name}
                  </CardTitle>{" "}
                  <CardDescription> {steps[currentStep - 1]?.description}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Progress value={(currentStep / 6) * 100} className="h-2" />{" "}
                  <p className="text-sm text-muted-foreground mt-2 text-center">
                    {" "}
                    Step {currentStep} of 6
                  </p>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {discoveredData.length > 0 && (
              <Card data-testid="card-discovered-data">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <FolderSearch className="h-5 w-5" /> Discovered Data Sources
                  </CardTitle>{" "}
                  <CardDescription>
                    Personal data found across connected systems
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {discoveredData.map((data, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-lg border bg-muted/20"
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            {" "}
                            <Database className="h-5 w-5 text-primary" />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="font-medium text-sm">{data.system}</p>{" "}
                            <div className="flex flex-wrap gap-1 mt-1">
                              {" "}
                              {data.dataTypes.map((type) => (
                                <Badge key={type} variant="secondary" className="text-xs">
                                  {type}
                                </Badge>
                              ))}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="text-right">
                          {" "}
                          <p className="font-semibold">{data.recordCount}</p>{" "}
                          <p className="text-xs text-muted-foreground">records</p>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {showResponsePackage && dsarRequest && (
              <div className="space-y-6">
                {" "}
                <Card
                  className="border-emerald-500/30 bg-emerald-500/5"
                  data-testid="card-completion"
                >
                  {" "}
                  <CardContent className="pt-6">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        {" "}
                        <CheckCircle className="h-8 w-8 text-emerald-500" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h3 className="text-lg font-semibold">DSAR Fulfilled Successfully</h3>{" "}
                        <p className="text-muted-foreground">
                          {" "}
                          Request {dsarRequest.id} completed {getDeadlineDays()} days before
                          deadline
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-response-package">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <FileOutput className="h-5 w-5" /> Response Package
                    </CardTitle>{" "}
                    <CardDescription>
                      Encrypted data package ready for delivery
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <FileText className="h-6 w-6 mx-auto text-primary mb-2" />{" "}
                        <p className="text-sm font-medium">Summary Report</p>{" "}
                        <p className="text-xs text-muted-foreground">PDF, 12 pages</p>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <Database className="h-6 w-6 mx-auto text-primary mb-2" />{" "}
                        <p className="text-sm font-medium">Data Export</p>{" "}
                        <p className="text-xs text-muted-foreground">JSON + CSV</p>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <History className="h-6 w-6 mx-auto text-primary mb-2" />{" "}
                        <p className="text-sm font-medium">Audit Trail</p>{" "}
                        <p className="text-xs text-muted-foreground">Full log</p>{" "}
                      </div>{" "}
                      <div className="text-center p-4 rounded-lg bg-muted/30">
                        {" "}
                        <Lock className="h-6 w-6 mx-auto text-primary mb-2" />{" "}
                        <p className="text-sm font-medium">Encryption</p>{" "}
                        <p className="text-xs text-muted-foreground">AES-256</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <CodeBlock
                      title="response_metadata.json"
                      data={{
                        requestId: dsarRequest.id,
                        requestType: formData.requestType,
                        jurisdiction: formData.jurisdiction,
                        requestor: {
                          name: formData.requestorName,
                          email: formData.requestorEmail,
                          verified: true,
                          verificationMethod: "Email + OTP",
                        },
                        fulfillment: {
                          submittedAt: dsarRequest.submittedAt,
                          completedAt: new Date().toISOString(),
                          processingTimeHours: 2.3,
                          withinSLA: true,
                        },
                        dataSources: discoveredData.length,
                        totalRecords: discoveredData.reduce((sum, d) => sum + d.recordCount, 0),
                        redactionsApplied: 47,
                        manualReviews: 3,
                        packageHash: `sha256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
                      }}
                    />{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        data-testid="button-download-package"
                      >
                        {" "}
                        <Download className="mr-2 h-4 w-4" /> Download Package
                      </Button>{" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        data-testid="button-send-to-requestor"
                      >
                        {" "}
                        <Send className="mr-2 h-4 w-4" /> Send to Requestor
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            {dsarRequest && (
              <Card data-testid="card-request-summary">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <FileText className="h-4 w-4" /> Request Summary
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Request ID</span>{" "}
                    <code className="font-mono">{dsarRequest.id}</code>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Type</span>{" "}
                    <Badge variant="outline">
                      {" "}
                      {REQUEST_TYPES.find((r) => r.id === dsarRequest.requestType)?.name}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Jurisdiction</span>{" "}
                    <span>
                      {JURISDICTIONS.find((j) => j.id === dsarRequest.jurisdiction)?.name}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Deadline</span>{" "}
                    <span>{new Date(dsarRequest.deadline).toLocaleDateString()}</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Status</span>{" "}
                    <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      {" "}
                      {showResponsePackage ? "Complete" : "In Progress"}
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Terminal className="h-4 w-4" /> Processing Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[400px] border rounded-md bg-zinc-950 p-3">
                  {" "}
                  {logs.length === 0 ? (
                    <p className="text-sm text-zinc-500 text-center py-8">
                      {" "}
                      Logs will appear here when processing starts...
                    </p>
                  ) : (
                    <div className="space-y-1 font-mono text-xs">
                      {" "}
                      {logs.map((log, idx) => (
                        <div key={idx} className="text-zinc-400">
                          {log}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-primary/5 border-primary/20">
              {" "}
              <CardContent className="pt-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <ShieldCheck className="h-5 w-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium text-sm">Regulatory Compliance</p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      Halogate automates DSAR fulfillment under GDPR,
                    </p>{" "}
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
