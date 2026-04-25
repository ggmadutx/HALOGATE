import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Shield,
  Code,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  Play,
  FileCode,
  GitBranch,
  Clock,
  Copy,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import {
  type SeverityLevel,
  getSeverityBadgeVariant,
  getSeverityLabel,
} from "@shared/status-enums";

interface Violation {
  pattern: string;
  match: string;
  line: number;
  severity: string;
}

interface ScanResult {
  scan: {
    id: string;
    contractName: string;
    contractPath: string;
    scanResult: string;
    violations: Violation[];
    passed: boolean;
    createdAt: string;
  };
  violations: Violation[];
  passed: boolean;
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
  };
}

interface HistoricalScan {
  id: string;
  contractName: string;
  contractPath: string;
  scanResult: string;
  violations: Violation[] | null;
  passed: boolean;
  createdAt: string;
}

const severityIconMap: Record<string, typeof AlertTriangle> = {
  critical: XCircle,
  high: AlertTriangle,
  medium: AlertTriangle,
  low: AlertTriangle,
  informational: AlertTriangle,
};

export default function PrivacyLinter() {
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [fileName, setFileName] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const {
    data: historicalScans = [],
    isLoading: scansLoading,
    isError: scansError,
  } = useQuery<HistoricalScan[]>({
    queryKey: ["/api/privacy-linter-scans"],
  });

  const analyzeMutation = useMutation({
    mutationFn: async (data: { code: string; fileName: string }) => {
      const response = await apiRequest("POST", "/api/privacy-linter-scans/analyze", data);
      return response.json();
    },
    onSuccess: (data: ScanResult) => {
      setScanResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-linter-scans"] });
      if (data.passed) {
        toast({
          title: "Scan Passed",
          description: "No privacy violations detected in your code.",
        });
      } else {
        toast({
          title: "Violations Found",
          description: `${data.summary.total}privacy violation(s) detected`,
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Failed to analyze code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (!code.trim() || !fileName.trim()) {
      toast({
        title: "Missing Input",
        description: "Please enter both code and file name.",
        variant: "destructive",
      });
      return;
    }
    analyzeMutation.mutate({ code, fileName });
  };

  const downloadPreCommitHook = async () => {
    try {
      const response = await fetch("/api/privacy-linter/pre-commit-hook", {
        credentials: "include",
      });
      const text = await response.text();
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "halogate-lint.sh";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: "Downloaded",
        description: "Pre-commit hook script downloaded successfully.",
      });
    } catch {
      toast({
        title: "Download Failed",
        description: "Failed to download pre-commit hook.",
        variant: "destructive",
      });
    }
  };

  const downloadGitHubAction = async () => {
    try {
      const response = await fetch("/api/privacy-linter/github-action", {
        credentials: "include",
      });
      const text = await response.text();
      const blob = new Blob([text], { type: "text/yaml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "halogate-privacy-audit.yml";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: "Downloaded",
        description: "GitHub Actions workflow downloaded successfully.",
      });
    } catch {
      toast({
        title: "Download Failed",
        description: "Failed to download GitHub Action.",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Copied to clipboard.",
    });
  };

  const forbiddenPatterns = [
    { name: "Email Address", description: "Detects email patterns in code", severity: "high" },
    {
      name: "SSN Pattern",
      description: "Detects Social Security Number patterns",
      severity: "critical",
    },
    {
      name: "Private Key",
      description: "Detects RSA/EC/DSA private key headers",
      severity: "critical",
    },
    {
      name: "AWS Access Key",
      description: "Detects AWS AKIA access key patterns",
      severity: "critical",
    },
    {
      name: "Generic API Key",
      description: "Detects hardcoded API key assignments",
      severity: "high",
    },
    {
      name: "Password Field",
      description: "Detects hardcoded password values",
      severity: "critical",
    },
    { name: "Phone Number", description: "Detects phone number patterns", severity: "medium" },
    {
      name: "Credit Card",
      description: "Detects credit card number patterns",
      severity: "critical",
    },
    {
      name: "Hardcoded Secret",
      description: "Detects hardcoded secrets/tokens",
      severity: "critical",
    },
    {
      name: "Wallet Address Logging",
      description: "Detects wallet address logging",
      severity: "high",
    },
    {
      name: "Unencrypted PII Variable",
      description: "Detects unencrypted PII variable names",
      severity: "high",
    },
  ];

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Privacy-by-Design Linter
          </h1>{" "}
          <p className="text-muted-foreground">Control P-01: Prevent PII leaks in code,</p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Badge variant="outline" className="gap-1">
            {" "}
            <Shield className="h-3 w-3" /> GDPR Art. 25
          </Badge>{" "}
          <Badge variant="outline" className="gap-1">
            {" "}
            <Code className="h-3 w-3" /> TECH-05
          </Badge>{" "}
        </div>{" "}
      </div>{" "}
      <Tabs defaultValue="scanner" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="scanner" data-testid="tab-scanner">
            {" "}
            <Play className="h-4 w-4 mr-2" /> Code Scanner
          </TabsTrigger>{" "}
          <TabsTrigger value="patterns" data-testid="tab-patterns">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Forbidden Patterns
          </TabsTrigger>{" "}
          <TabsTrigger value="integration" data-testid="tab-integration">
            {" "}
            <GitBranch className="h-4 w-4 mr-2" /> CI/CD Integration
          </TabsTrigger>{" "}
          <TabsTrigger value="history" data-testid="tab-history">
            {" "}
            <Clock className="h-4 w-4 mr-2" /> Scan History
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="scanner" className="space-y-4">
          {" "}
          <div className="grid gap-4 lg:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <FileCode className="h-5 w-5" /> Code Input
                </CardTitle>{" "}
                <CardDescription>Paste code to scan for privacy violations</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="fileName">File Name</Label>{" "}
                  <Input
                    id="fileName"
                    placeholder="e.g., auth/login.ts"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    data-testid="input-filename"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="code">Code Content</Label>{" "}
                  <Textarea
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="font-mono text-sm min-h-[300px]"
                    data-testid="input-code"
                  />{" "}
                </div>{" "}
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending}
                  className="w-full"
                  data-testid="button-analyze"
                >
                  {" "}
                  {analyzeMutation.isPending ? (
                    <>
                      {" "}
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      {" "}
                      <Play className="h-4 w-4 mr-2" /> Run Privacy Scan
                    </>
                  )}
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  {scanResult?.passed ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : scanResult ? (
                    <XCircle className="h-5 w-5 text-red-500" />
                  ) : (
                    <Shield className="h-5 w-5" />
                  )}
                  Scan Results
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {scanResult
                    ? scanResult.passed
                      ? "No violations detected"
                      : `${scanResult.summary.total} violation(s) found`
                    : "Run a scan to see results"}
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {!scanResult ? (
                  <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                    {" "}
                    <Shield className="h-12 w-12 mb-4 opacity-50" />{" "}
                    <p>Enter code and click "Run Privacy Scan"</p>{" "}
                  </div>
                ) : scanResult.passed ? (
                  <div className="flex flex-col items-center justify-center h-[300px] text-green-600 dark:text-green-400">
                    {" "}
                    <CheckCircle className="h-16 w-16 mb-4" />{" "}
                    <p className="text-xl font-semibold">Privacy Scan Passed</p>{" "}
                    <p className="text-muted-foreground mt-2">No PII or secrets detected</p>{" "}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {" "}
                    <div className="grid grid-cols-3 gap-2">
                      {" "}
                      <div className="p-3 rounded-md bg-red-100 dark:bg-red-900/20 text-center">
                        {" "}
                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                          {" "}
                          {scanResult.summary.critical}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Critical</div>{" "}
                      </div>{" "}
                      <div className="p-3 rounded-md bg-orange-100 dark:bg-orange-900/20 text-center">
                        {" "}
                        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                          {" "}
                          {scanResult.summary.high}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">High</div>{" "}
                      </div>{" "}
                      <div className="p-3 rounded-md bg-yellow-100 dark:bg-yellow-900/20 text-center">
                        {" "}
                        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                          {" "}
                          {scanResult.summary.medium}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">Medium</div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Separator />{" "}
                    <ScrollArea className="h-[200px]">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        {scanResult.violations.map((v, i) => {
                          const severity = (v.severity as SeverityLevel) || "medium";
                          const severityVariant = getSeverityBadgeVariant(severity);
                          const severityLabel = getSeverityLabel(severity);
                          const Icon = severityIconMap[v.severity] || AlertTriangle;
                          return (
                            <div key={i} className="p-3 rounded-md border bg-card">
                              {" "}
                              <div className="flex items-start justify-between gap-2">
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <Icon className="h-4 w-4 flex-shrink-0" />{" "}
                                  <span className="font-medium">{v.pattern}</span>{" "}
                                </div>{" "}
                                <Badge variant={severityVariant}> {severityLabel}</Badge>{" "}
                              </div>{" "}
                              <div className="mt-2 text-sm text-muted-foreground">
                                {" "}
                                <span className="font-mono bg-muted px-1 rounded">
                                  Line {v.line}
                                </span>{" "}
                                <span className="ml-2 font-mono text-xs break-all">
                                  {v.match}
                                </span>{" "}
                              </div>{" "}
                            </div>
                          );
                        })}
                      </div>{" "}
                    </ScrollArea>{" "}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="patterns" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Forbidden Patterns</CardTitle>{" "}
              <CardDescription>These patterns are blocked by the</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-3 md:grid-cols-2">
                {" "}
                {forbiddenPatterns.map((pattern) => {
                  const severity = (pattern.severity as SeverityLevel) || "medium";
                  const severityVariant = getSeverityBadgeVariant(severity);
                  const severityLabel = getSeverityLabel(severity);
                  return (
                    <div key={pattern.name} className="p-4 rounded-md border bg-card">
                      {" "}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {" "}
                        <span className="font-medium">{pattern.name}</span>{" "}
                        <Badge variant={severityVariant}> {severityLabel}</Badge>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">{pattern.description}</p>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="integration" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Code className="h-5 w-5" /> Pre-Commit Hook
                </CardTitle>{" "}
                <CardDescription>Block commits containing PII before they</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="p-4 bg-muted rounded-md">
                  {" "}
                  <p className="text-sm mb-3">Installation steps:</p>{" "}
                  <ol className="text-sm space-y-2 text-muted-foreground list-decimal list-inside">
                    {" "}
                    <li>
                      Install Husky:{" "}
                      <code className="bg-background px-1 rounded">npx husky install</code>
                    </li>{" "}
                    <li>Download the hook script below</li>{" "}
                    <li>
                      Place in <code className="bg-background px-1 rounded">.husky/pre-commit</code>
                    </li>{" "}
                    <li>
                      Make executable:{" "}
                      <code className="bg-background px-1 rounded">chmod +x .husky/pre-commit</code>
                    </li>{" "}
                  </ol>{" "}
                </div>{" "}
                <Button
                  onClick={downloadPreCommitHook}
                  className="w-full"
                  data-testid="button-download-hook"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download Pre-Commit Hook
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <GitBranch className="h-5 w-5" /> GitHub Actions
                </CardTitle>{" "}
                <CardDescription>
                  Deep scan with TruffleHog for secrets and PII
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="p-4 bg-muted rounded-md">
                  {" "}
                  <p className="text-sm mb-3">Installation steps:</p>{" "}
                  <ol className="text-sm space-y-2 text-muted-foreground list-decimal list-inside">
                    {" "}
                    <li>Download the workflow file below</li>{" "}
                    <li>
                      Place in{" "}
                      <code className="bg-background px-1 rounded">.github/workflows/</code>
                    </li>{" "}
                    <li>Commit and push to your repository</li>{" "}
                    <li>Workflow runs on push to main/develop</li>{" "}
                  </ol>{" "}
                </div>{" "}
                <Button
                  onClick={downloadGitHubAction}
                  className="w-full"
                  data-testid="button-download-action"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download GitHub Action
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Quick Setup Commands</CardTitle>{" "}
              <CardDescription>Copy these commands to quickly set up</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label>Install Husky</Label>{" "}
                <div className="flex gap-2">
                  {" "}
                  <code className="flex-1 p-3 bg-muted rounded-md font-mono text-sm">
                    {" "}
                    npm install husky --save-dev && npx husky install
                  </code>{" "}
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() =>
                      copyToClipboard("npm install husky --save-dev && npx husky install")
                    }
                    data-testid="button-copy-husky"
                  >
                    {" "}
                    <Copy className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label>Create .husky directory</Label>{" "}
                <div className="flex gap-2">
                  {" "}
                  <code className="flex-1 p-3 bg-muted rounded-md font-mono text-sm">
                    {" "}
                    mkdir -p .husky && chmod +x .husky/pre-commit
                  </code>{" "}
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => copyToClipboard("mkdir -p .husky && chmod +x .husky/pre-commit")}
                    data-testid="button-copy-mkdir"
                  >
                    {" "}
                    <Copy className="h-4 w-4" />{" "}
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="history" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Scan History</CardTitle>{" "}
              <CardDescription>Previous privacy scans and their results</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {scansLoading ? (
                <div className="flex items-center justify-center h-32">
                  {" "}
                  <Loader2 className="h-6 w-6 animate-spin" />{" "}
                </div>
              ) : historicalScans.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                  {" "}
                  <Clock className="h-8 w-8 mb-2 opacity-50" /> <p>No scans recorded yet</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {historicalScans.map((scan) => (
                    <div key={scan.id} className="p-4 rounded-md border bg-card">
                      {" "}
                      <div className="flex items-center justify-between gap-4 flex-wrap">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          {scan.passed ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                          <div>
                            {" "}
                            <p className="font-medium">{scan.contractName}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {" "}
                              {format(new Date(scan.createdAt), "PPp")}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <Badge variant={scan.passed ? "default" : "destructive"}>
                          {" "}
                          {scan.scanResult}
                        </Badge>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
