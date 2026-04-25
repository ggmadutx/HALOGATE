import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import {
  Copy,
  Key,
  Shield,
  FileText,
  AlertTriangle,
  Webhook,
  Clock,
  Server,
  Lock,
  CheckCircle,
  Code,
  Zap,
  Link,
  Bell,
  Globe,
  Building2,
  ShieldCheck,
  Layers,
  RefreshCw,
  Network,
} from "lucide-react";
import { API_CATEGORIES, METHOD_COLORS } from "./api-documentation-data";
import type { HttpMethod, Endpoint, ApiCategory } from "./api-documentation-data";

function MethodBadge({ method }: { method: HttpMethod }) {
  return (
    <Badge
      variant="outline"
      className={`font-mono text-xs ${METHOD_COLORS[method]}`}
      data-testid={`badge-method-${method.toLowerCase()}`}
    >
      {method}
    </Badge>
  );
}

function CodeBlock({ code, title }: { code: string; title?: string }) {
  const { toast } = useToast();

  const handleCopy = () => {
    const baseUrl =
      typeof window !== "undefined" ? window.location.origin : "https://api.halogate.io";
    const codeWithBaseUrl = code.replace(/{baseUrl}/g, baseUrl);
    navigator.clipboard.writeText(codeWithBaseUrl);
    toast({
      title: "Copied to clipboard",
      description: "Code snippet copied successfully",
    });
  };

  return (
    <div className="relative group">
      {title && <div className="text-xs text-muted-foreground mb-1 font-medium">{title}</div>}
      <div className="relative">
        <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto text-sm font-mono border">
          <code>{code}</code>
        </pre>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
          data-testid={`button-copy-${title?.toLowerCase().replace(/\s+/g, "-") || "code"}`}
          aria-label="Copy"
        >
          <Copy className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function EndpointCard({ endpoint }: { endpoint: Endpoint }) {
  return (
    <div
      className="p-4 border rounded-lg space-y-4"
      data-testid={`endpoint-${endpoint.method.toLowerCase()}-${endpoint.path.replace(/[/:]/g, "-")}`}
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <MethodBadge method={endpoint.method} />
          <code className="text-sm font-mono font-medium">{endpoint.path}</code>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="w-3 h-3" />
          {endpoint.auth}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{endpoint.description}</p>
      <div className="space-y-4">
        {endpoint.requestSchema && <CodeBlock code={endpoint.requestSchema} title="Request Body" />}
        <CodeBlock code={endpoint.responseSchema} title="Response" />
        <CodeBlock code={endpoint.curlExample} title="cURL Example" />
      </div>
    </div>
  );
}

function SidebarNav({
  categories,
  activeSection,
  onSectionClick,
}: {
  categories: ApiCategory[];
  activeSection: string;
  onSectionClick: (id: string) => void;
}) {
  return (
    <Card className="sticky top-4" data-testid="card-sidebar-nav">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">API Reference</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-300px)]">
          <nav className="space-y-1">
            <button
              onClick={() => onSectionClick("overview")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate ${
                activeSection === "overview"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-overview"
            >
              Overview
            </button>
            <button
              onClick={() => onSectionClick("api-explorer")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "api-explorer"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-api-explorer"
            >
              <Zap className="w-4 h-4" />
              API Explorer
            </button>
            <button
              onClick={() => onSectionClick("code-samples")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "code-samples"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-code-samples"
            >
              <Code className="w-4 h-4" />
              Code Samples
            </button>
            <button
              onClick={() => onSectionClick("rate-limiting")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "rate-limiting"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-rate-limiting"
            >
              <Clock className="w-4 h-4" />
              Rate Limiting
            </button>
            <button
              onClick={() => onSectionClick("webhook-events")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "webhook-events"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-webhook-events"
            >
              <Bell className="w-4 h-4" />
              Webhook Events
            </button>
            <div className="my-2 border-t" />
            <div className="text-xs font-medium text-muted-foreground px-3 py-1 uppercase tracking-wider">
              Enterprise
            </div>
            <button
              onClick={() => onSectionClick("enterprise-integration")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "enterprise-integration"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-enterprise-integration"
            >
              <Building2 className="w-4 h-4" />
              Enterprise Integration
            </button>
            <button
              onClick={() => onSectionClick("regional-endpoints")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "regional-endpoints"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-regional-endpoints"
            >
              <Globe className="w-4 h-4" />
              Regional Endpoints
            </button>
            <button
              onClick={() => onSectionClick("security-features")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                activeSection === "security-features"
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              data-testid="nav-security-features"
            >
              <ShieldCheck className="w-4 h-4" />
              Security Features
            </button>
            <div className="my-2 border-t" />
            {API_CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => onSectionClick(category.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover-elevate flex items-center gap-2 ${
                  activeSection === category.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground"
                }`}
                data-testid={`nav-${category.id}`}
              >
                <category.icon className="w-4 h-4" />
                {category.name}
              </button>
            ))}
          </nav>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function OverviewSection() {
  const baseUrl =
    typeof window !== "undefined" ? window.location.origin : "https://api.halogate.io";

  return (
    <div className="space-y-6" id="overview" data-testid="section-overview">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="w-5 h-5" />
            Getting Started
          </CardTitle>
          <CardDescription>Everything you need to integrate with the Halogate API</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Server className="w-4 h-4 text-primary" />
                <span className="font-medium">Base URL</span>
              </div>
              <code
                className="text-sm bg-muted px-2 py-1 rounded font-mono"
                data-testid="text-base-url"
              >
                {baseUrl}
              </code>
            </div>
            <div className="p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-4 h-4 text-primary" />
                <span className="font-medium">Authentication</span>
              </div>
              <p className="text-sm text-muted-foreground">
                API Key via <code className="bg-muted px-1 rounded">X-API-Key</code> header or
                Bearer token
              </p>
            </div>
            <div className="p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="font-medium">Rate Limits</span>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-rate-limits">
                100 requests per minute
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Authentication Methods</h3>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/30 border">
                <div className="flex items-center gap-2 mb-2">
                  <Key className="w-4 h-4" />
                  <span className="font-medium">API Key Authentication</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Include your API key in the X-API-Key header
                </p>
                <CodeBlock
                  code={`curl -X GET "${baseUrl}/api/dsars" \\
  -H "X-API-Key: hg_live_your_api_key_here"`}
                />
              </div>
              <div className="p-4 rounded-lg bg-muted/30 border">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium">Bearer Token Authentication</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Use a Bearer token in the Authorization header
                </p>
                <CodeBlock
                  code={`curl -X GET "${baseUrl}/api/dsars" \\
  -H "Authorization: Bearer your_access_token_here"`}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Response Format</h3>
            <p className="text-sm text-muted-foreground">
              All API responses are returned in JSON format
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium">Success Response</span>
                </div>
                <CodeBlock
                  code={`{
  "data": { ... },
  "meta": {
    "requestId": "req_abc123"
  }
}`}
                />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-medium">Error Response</span>
                </div>
                <CodeBlock
                  code={`{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": []
  }
}`}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

const EXPLORER_ENDPOINTS = [
  {
    id: "controls",
    method: "GET" as HttpMethod,
    path: "/api/controls",
    description: "List all compliance controls with filtering options",
    requestSchema: null,
    responseSchema: `{
  "data": [
    {
      "id": "ctrl_001",
      "name": "Data Encryption at Rest",
      "framework": "SOC2",
      "category": "Security",
      "status": "implemented",
      "lastAssessed": "2026-01-10T14:30:00Z"
    }
  ],
  "total": 156,
  "page": 1,
  "limit": 20
}`,
  },
  {
    id: "frameworks",
    method: "GET" as HttpMethod,
    path: "/api/frameworks",
    description: "List all supported compliance frameworks",
    requestSchema: null,
    responseSchema: `{
  "data": [
    {
      "id": "fw_gdpr",
      "name": "GDPR",
      "version": "2016/679",
      "region": "EU",
      "controlCount": 87,
      "complianceScore": 94.5
    },
    {
      "id": "fw_soc2",
      "name": "SOC 2 Type II",
      "version": "2017",
      "region": "Global",
      "controlCount": 64,
      "complianceScore": 89.2
    }
  ]
}`,
  },
  {
    id: "compliance-check",
    method: "POST" as HttpMethod,
    path: "/api/compliance-check",
    description: "Run a compliance assessment against selected frameworks",
    requestSchema: `{
  "frameworks": ["gdpr", "soc2"],
  "scope": "full" | "incremental",
  "notifyOnComplete": true,
  "includeRemediation": true
}`,
    responseSchema: `{
  "assessmentId": "assess_xyz789",
  "status": "running",
  "frameworks": ["gdpr", "soc2"],
  "startedAt": "2026-01-15T10:00:00Z",
  "estimatedCompletion": "2026-01-15T10:15:00Z"
}`,
  },
  {
    id: "chain-evidence",
    method: "GET" as HttpMethod,
    path: "/api/chain-evidence/:network",
    description: "Retrieve blockchain-anchored compliance evidence",
    requestSchema: null,
    responseSchema: `{
  "network": "ethereum",
  "evidenceRecords": [
    {
      "id": "ev_001",
      "txHash": "0x1a2b3c4d5e6f...",
      "blockNumber": 19234567,
      "timestamp": "2026-01-14T08:30:00Z",
      "controlId": "ctrl_001",
      "evidenceType": "audit_log",
      "merkleRoot": "0xabcdef...",
      "verified": true
    }
  ],
  "totalRecords": 1247
}`,
  },
];

const CODE_SAMPLES = {
  javascript: `const response = await fetch('https://api.halogate.io/v1/controls', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});

const data = await response.json();`,
  python: `import requests

response = requests.get(
  'https://api.halogate.io/v1/controls',
  headers={
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
)

data = response.json()
print(data['data'])`,
  curl: `curl -X GET "https://api.halogate.io/v1/controls" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`,
  go: `package main

import (
  "fmt"
  "net/http"
  "io/ioutil"
)

func main() {
  client := &http.Client{}
  req, _ := http.NewRequest("GET", 
  "https://api.halogate.io/v1/controls", nil)
  req.Header.Add("Authorization", "Bearer YOUR_API_KEY")
  req.Header.Add("Content-Type", "application/json")
  
  resp, _ := client.Do(req)
  body, _ := ioutil.ReadAll(resp.Body)
  fmt.Println(string(body))
}`,
};

const RATE_LIMIT_TIERS = [
  { tier: "DIY", limit: "100/min", color: "text-muted-foreground" },
  { tier: "Professional", limit: "500/min", color: "text-blue-500" },
  { tier: "Enterprise", limit: "2000/min", color: "text-primary" },
  { tier: "Institutional", limit: "Unlimited", color: "text-amber-500" },
];

const WEBHOOK_EVENTS = [
  {
    event: "compliance.updated",
    description: "Triggered when compliance status changes for any control",
    payload: `{
  "event": "compliance.updated",
  "timestamp": "2026-01-15T14:30:00Z",
  "data": {
    "controlId": "ctrl_001",
    "frameworkId": "fw_gdpr",
    "previousStatus": "partial",
    "newStatus": "compliant",
    "score": 98.5,
    "updatedBy": "user@company.com"
  }
}`,
  },
  {
    event: "control.failed",
    description: "Triggered when a control assessment fails or becomes non-compliant",
    payload: `{
  "event": "control.failed",
  "timestamp": "2026-01-15T16:45:00Z",
  "data": {
    "controlId": "ctrl_042",
    "controlName": "Access Review Quarterly",
    "framework": "SOC2",
    "failureReason": "Review not completed within required timeframe",
    "dueDate": "2026-01-14T23:59:59Z",
    "severity": "high"
  }
}`,
  },
  {
    event: "breach.detected",
    description: "Triggered when a potential data breach is detected",
    payload: `{
  "event": "breach.detected",
  "timestamp": "2026-01-15T09:12:00Z",
  "data": {
    "incidentId": "inc_789",
    "severity": "critical",
    "detectionSource": "anomaly_detection",
    "affectedSystems": ["user_database", "auth_service"],
    "estimatedRecords": 1500,
    "autoContainment": true
  }
}`,
  },
  {
    event: "dsar.received",
    description: "Triggered when a new Data Subject Access Request is received",
    payload: `{
  "event": "dsar.received",
  "timestamp": "2026-01-15T11:20:00Z",
  "data": {
    "dsarId": "dsar_456",
    "type": "access",
    "subjectEmail": "user@example.com",
    "jurisdiction": "EU",
    "deadline": "2026-02-14T11:20:00Z",
    "priority": "normal"
  }
}`,
  },
];

function InteractiveApiExplorer() {
  const [activeEndpoint, setActiveEndpoint] = useState("controls");
  const endpoint = EXPLORER_ENDPOINTS.find((e) => e.id === activeEndpoint)!;

  return (
    <div className="space-y-6" id="api-explorer" data-testid="section-api-explorer">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Interactive API Explorer</CardTitle>
              <CardDescription>Try out key API endpoints with sample data</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeEndpoint} onValueChange={setActiveEndpoint} className="w-full">
            <TabsList
              className="grid w-full grid-cols-2 lg:grid-cols-4 mb-6"
              data-testid="tabs-api-explorer"
            >
              <TabsTrigger value="controls" data-testid="tab-controls">
                <span className="hidden sm:inline">GET</span> /controls
              </TabsTrigger>
              <TabsTrigger value="frameworks" data-testid="tab-frameworks">
                <span className="hidden sm:inline">GET</span> /frameworks
              </TabsTrigger>
              <TabsTrigger value="compliance-check" data-testid="tab-compliance-check">
                <span className="hidden sm:inline">POST</span> /compliance-check
              </TabsTrigger>
              <TabsTrigger value="chain-evidence" data-testid="tab-chain-evidence">
                <span className="hidden sm:inline">GET</span> /chain-evidence
              </TabsTrigger>
            </TabsList>
            {EXPLORER_ENDPOINTS.map((ep) => (
              <TabsContent
                key={ep.id}
                value={ep.id}
                className="space-y-4"
                data-testid={`content-${ep.id}`}
              >
                <div className="flex items-center gap-3 flex-wrap">
                  <MethodBadge method={ep.method} />
                  <code className="text-sm font-mono font-medium bg-muted px-2 py-1 rounded">
                    {ep.path}
                  </code>
                </div>
                <p className="text-sm text-muted-foreground">{ep.description}</p>
                <div className="grid gap-4 lg:grid-cols-2">
                  {ep.requestSchema && (
                    <div>
                      <CodeBlock code={ep.requestSchema} title="Request Body" />
                    </div>
                  )}
                  <div className={ep.requestSchema ? "" : "lg:col-span-2"}>
                    <CodeBlock code={ep.responseSchema} title="Response" />
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function CodeSamplesSection() {
  const [activeLanguage, setActiveLanguage] = useState("javascript");

  return (
    <div className="space-y-6" id="code-samples" data-testid="section-code-samples">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Code className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Code Samples</CardTitle>
              <CardDescription>Example API calls in multiple languages</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground">Language:</span>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(CODE_SAMPLES).map((lang) => (
                  <Button
                    key={lang}
                    variant={activeLanguage === lang ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveLanguage(lang)}
                    data-testid={`button-lang-${lang}`}
                  >
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Badge
                  variant="outline"
                  className="bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30 font-mono text-xs"
                >
                  GET
                </Badge>
                <code className="text-sm font-mono">/api/controls</code>
                <span className="text-xs text-muted-foreground ml-auto">List all controls</span>
              </div>
              <CodeBlock code={CODE_SAMPLES[activeLanguage as keyof typeof CODE_SAMPLES]} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function RateLimitingSection() {
  return (
    <div className="space-y-6" id="rate-limiting" data-testid="section-rate-limiting">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Rate Limiting</CardTitle>
              <CardDescription>API rate limits and usage policies</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-medium mb-4">Rate Limits by Tier</h4>
            <div className="grid gap-4 md:grid-cols-4">
              {RATE_LIMIT_TIERS.map((tier) => (
                <div
                  key={tier.tier}
                  className="p-4 rounded-lg border text-center"
                  data-testid={`tier-${tier.tier.toLowerCase()}`}
                >
                  <div className="text-sm text-muted-foreground mb-1">{tier.tier}</div>
                  <div className={`text-2xl font-bold font-mono ${tier.color}`}>{tier.limit}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-4">Rate Limit Headers</h4>
            <div className="space-y-3">
              <div className="p-3 rounded-lg border bg-muted/30">
                <div className="flex items-start gap-3">
                  <code className="font-mono text-sm bg-muted px-2 py-1 rounded whitespace-nowrap">
                    X-RateLimit-Limit
                  </code>
                  <p className="text-sm text-muted-foreground">
                    Maximum number of requests allowed per minute
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-muted/30">
                <div className="flex items-start gap-3">
                  <code className="font-mono text-sm bg-muted px-2 py-1 rounded whitespace-nowrap">
                    X-RateLimit-Remaining
                  </code>
                  <p className="text-sm text-muted-foreground">
                    Number of requests remaining in the current window
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-muted/30">
                <div className="flex items-start gap-3">
                  <code className="font-mono text-sm bg-muted px-2 py-1 rounded whitespace-nowrap">
                    X-RateLimit-Reset
                  </code>
                  <p className="text-sm text-muted-foreground">
                    Unix timestamp when the rate limit window resets
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-4">Example Response Headers</h4>
            <CodeBlock
              code={`HTTP/1.1 200 OK
X-RateLimit-Limit: 500
X-RateLimit-Remaining: 487
X-RateLimit-Reset: 1705330800
Content-Type: application/json`}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WebhookEventsSection() {
  return (
    <div className="space-y-6" id="webhook-events" data-testid="section-webhook-events">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Webhook Events Catalog</CardTitle>
              <CardDescription>Available webhook events and payloads</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Accordion
            type="single"
            collapsible
            className="w-full"
            data-testid="accordion-webhook-events"
          >
            {WEBHOOK_EVENTS.map((webhookEvent, index) => (
              <AccordionItem
                key={webhookEvent.event}
                value={webhookEvent.event}
                data-testid={`webhook-item-${index}`}
              >
                <AccordionTrigger
                  className="hover:no-underline"
                  data-testid={`webhook-trigger-${webhookEvent.event}`}
                >
                  <div className="flex items-center gap-3 text-left">
                    <Badge variant="outline" className="font-mono text-xs">
                      {webhookEvent.event}
                    </Badge>
                    <span className="text-sm text-muted-foreground hidden sm:inline">
                      {webhookEvent.description}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <p className="text-sm text-muted-foreground sm:hidden">
                      {webhookEvent.description}
                    </p>
                    <CodeBlock code={webhookEvent.payload} title="Sample Payload" />
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

function EnterpriseIntegrationSection() {
  return (
    <div
      className="space-y-6"
      id="enterprise-integration"
      data-testid="section-enterprise-integration"
    >
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Enterprise Integration</CardTitle>
              <CardDescription>Authentication methods and scalability controls</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Key className="w-4 h-4" /> API Authentication Methods
            </h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 rounded-lg border" data-testid="auth-method-api-key">
                <div className="flex items-center gap-2 mb-2">
                  <Key className="w-4 h-4 text-primary" />
                  <span className="font-medium">API Key</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Simple key-based authentication for server-to-server communication
                </p>
                <Badge variant="outline" className="text-xs">
                  All Tiers
                </Badge>
              </div>
              <div className="p-4 rounded-lg border" data-testid="auth-method-oauth">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-medium">OAuth 2.0</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Industry-standard OAuth 2.0 with authorization code grant
                </p>
                <Badge variant="outline" className="text-xs">
                  Professional+
                </Badge>
              </div>
              <div className="p-4 rounded-lg border" data-testid="auth-method-mtls">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-4 h-4 text-primary" />
                  <span className="font-medium">mTLS</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Mutual TLS for the highest level of connection security
                </p>
                <Badge variant="outline" className="text-xs">
                  Institutional
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SecurityFeaturesSection() {
  return (
    <div className="space-y-6" id="security-features" data-testid="section-security-features">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>API Security Features</CardTitle>
              <CardDescription>Advanced protection for your data and integrations</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" /> Request Signing
              </h4>
              <p className="text-sm text-muted-foreground">
                Optional HMAC-SHA256 request signing for all data mutation operations (POST, PUT,
                PATCH, DELETE).
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" /> IP Whitelisting
              </h4>
              <p className="text-sm text-muted-foreground">
                Restrict API access to specific CIDR ranges for your infrastructure.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" /> Key Rotation
              </h4>
              <p className="text-sm text-muted-foreground">
                Automatic or programmatic API key rotation without service interruption.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" /> Private Link
              </h4>
              <p className="text-sm text-muted-foreground">
                Direct connection via AWS PrivateLink or GCP Service Directory for zero public
                transit.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ApiDocumentation() {
  const [activeSection, setActiveSection] = useState("overview");

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <SidebarNav
            categories={API_CATEGORIES}
            activeSection={activeSection}
            onSectionClick={scrollToSection}
          />
        </aside>
        <main className="space-y-12">
          <OverviewSection />
          <InteractiveApiExplorer />
          <CodeSamplesSection />
          <RateLimitingSection />
          <WebhookEventsSection />
          <EnterpriseIntegrationSection />
          <SecurityFeaturesSection />

          {API_CATEGORIES.map((category) => (
            <div
              key={category.id}
              id={category.id}
              className="space-y-6 pt-6"
              data-testid={`section-${category.id}`}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
                  <category.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{category.name}</h2>
                  <p className="text-muted-foreground">{category.description}</p>
                </div>
              </div>
              <div className="grid gap-6">
                {category.endpoints.map((endpoint) => (
                  <EndpointCard key={`${endpoint.method}-${endpoint.path}`} endpoint={endpoint} />
                ))}
              </div>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}
