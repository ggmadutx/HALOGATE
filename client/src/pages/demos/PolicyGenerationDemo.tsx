/**
 * Policy Generation Demo (Client-Side Simulation)
 *
 * This is an interactive demo/simulation that runs entirely in the browser.
 * All generated policy content, configuration options, and export state are
 * local and will be lost on page refresh. In production, generated policies
 * would be saved to the document management system, versioned, and linked
 * to the organization's compliance program with approval workflows.
 */
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Shield,
  Cookie,
  Clock,
  Database,
  Users,
  Globe,
  Lock,
  Eye,
  Trash2,
  Share2,
  AlertTriangle,
  FileCheck,
  Building2,
  Smartphone,
  Mail,
  CreditCard,
  CheckCircle2,
  Play,
  RefreshCw,
  ArrowRight,
  Download,
  History,
  Edit3,
  Save,
  FileDown,
  Wand2,
  FileType,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface PolicyTemplate {
  id: string;
  name: string;
  icon: typeof FileText;
  category: "core" | "operational" | "technical" | "specialized";
  description: string;
  estimatedTime: string;
}

interface PolicyVersion {
  version: string;
  date: string;
  author: string;
  changes: string;
  status: "current" | "previous";
}

interface PlaceholderField {
  placeholder: string;
  value: string;
  filled: boolean;
}

const policyTemplates: PolicyTemplate[] = [
  {
    id: "data-protection",
    name: "Data Protection Policy",
    icon: Shield,
    category: "core",
    description: "data protection framework",
    estimatedTime: "5 min",
  },
  {
    id: "cookie-policy",
    name: "Cookie Policy",
    icon: Cookie,
    category: "core",
    description: "Cookie usage and consent management",
    estimatedTime: "3 min",
  },
  {
    id: "data-retention",
    name: "Data Retention Policy",
    icon: Clock,
    category: "core",
    description: "Data lifecycle and retention schedules",
    estimatedTime: "4 min",
  },
  {
    id: "privacy-notice",
    name: "Privacy Notice",
    icon: Eye,
    category: "core",
    description: "External privacy disclosure document",
    estimatedTime: "4 min",
  },
  {
    id: "data-breach",
    name: "Data Breach Response",
    icon: AlertTriangle,
    category: "operational",
    description: "Incident response procedures",
    estimatedTime: "6 min",
  },
  {
    id: "access-control",
    name: "Access Control Policy",
    icon: Lock,
    category: "technical",
    description: "User access and permissions framework",
    estimatedTime: "5 min",
  },
  {
    id: "dsar-procedure",
    name: "DSAR Procedure",
    icon: Users,
    category: "operational",
    description: "Data subject request handling",
    estimatedTime: "4 min",
  },
  {
    id: "vendor-management",
    name: "Vendor Management Policy",
    icon: Building2,
    category: "operational",
    description: "Third-party risk management",
    estimatedTime: "5 min",
  },
  {
    id: "cross-border",
    name: "Cross-Border Transfer Policy",
    icon: Globe,
    category: "specialized",
    description: "International data transfer rules",
    estimatedTime: "6 min",
  },
  {
    id: "data-classification",
    name: "Data Classification Policy",
    icon: Database,
    category: "technical",
    description: "Data categorization standards",
    estimatedTime: "4 min",
  },
  {
    id: "deletion-policy",
    name: "Data Deletion Policy",
    icon: Trash2,
    category: "operational",
    description: "Secure data disposal procedures",
    estimatedTime: "3 min",
  },
  {
    id: "sharing-policy",
    name: "Data Sharing Policy",
    icon: Share2,
    category: "operational",
    description: "Internal and external data sharing",
    estimatedTime: "4 min",
  },
  {
    id: "mobile-device",
    name: "Mobile Device Policy",
    icon: Smartphone,
    category: "technical",
    description: "BYOD and mobile security",
    estimatedTime: "4 min",
  },
  {
    id: "email-policy",
    name: "Email & Communications Policy",
    icon: Mail,
    category: "technical",
    description: "Electronic communications standards",
    estimatedTime: "3 min",
  },
  {
    id: "payment-data",
    name: "Payment Data Policy",
    icon: CreditCard,
    category: "specialized",
    description: "PCI-DSS compliance framework",
    estimatedTime: "5 min",
  },
  {
    id: "employee-privacy",
    name: "Employee Privacy Policy",
    icon: Users,
    category: "specialized",
    description: "Workplace privacy standards",
    estimatedTime: "4 min",
  },
  {
    id: "records-management",
    name: "Records Management Policy",
    icon: FileCheck,
    category: "operational",
    description: "Document retention and archival",
    estimatedTime: "4 min",
  },
];

const companyPlaceholders: PlaceholderField[] = [
  { placeholder: "{{company_name}}", value: "Acme Corp", filled: false },
  {
    placeholder: "{{company_address}}",
    value: "123 Innovation Drive, San Francisco, CA 94105",
    filled: false,
  },
  { placeholder: "{{dpo_name}}", value: "Sarah Johnson", filled: false },
  { placeholder: "{{dpo_email}}", value: "privacy@acmecorp.com", filled: false },
  { placeholder: "{{effective_date}}", value: "January 1, 2025", filled: false },
  { placeholder: "{{review_period}}", value: "12 months", filled: false },
  { placeholder: "{{jurisdiction}}", value: "California, United States", filled: false },
  { placeholder: "{{contact_email}}", value: "support@acmecorp.com", filled: false },
];

const policyContent = `# {{policy_title}}

**Version:** 1.0 
**Effective Date:** {{effective_date}} 
**Last Reviewed:** {{effective_date}} 
**Next Review:** {{review_period}} from effective date 
**Policy Owner:** {{dpo_name}}

---

## 1. Purpose

This policy establishes the framework for {{company_name}} to ensure compliance with applicable data protection regulations and to protect the privacy rights of individuals whose personal data we process.

## 2. Scope

This policy applies to:
- All employees, contractors, and agents of {{company_name}}
- All personal data processed by {{company_name}}
- All systems and processes that handle personal data
- Our offices located at {{company_address}}

## 3. Data Protection Principles

{{company_name}} is committed to the following data protection principles:

1. **Lawfulness, Fairness, and Transparency** - We process personal data lawfully, fairly, and transparently.
2. **Purpose Limitation** - We collect data for specified, explicit, and legitimate purposes.
3. **Data Minimization** - We ensure data is adequate, relevant, and limited to what is necessary.
4. **Accuracy** - We keep personal data accurate and up to date.
5. **Storage Limitation** - We retain data only as long as necessary.
6. **Integrity and Confidentiality** - We process data securely.

## 4. Roles and Responsibilities

### Data Protection Officer
- **Name:** {{dpo_name}}
- **Email:** {{dpo_email}}

The DPO is responsible for overseeing data protection strategy and implementation.

## 5. Data Subject Rights

Individuals have the right to:
- Access their personal data
- Rectification of inaccurate data
- Erasure ("right to be forgotten")
- Restrict processing
- Data portability
- Object to processing
- Not be subject to automated decision-making

To exercise these rights, contact: {{contact_email}}

## 6. Jurisdiction

This policy is governed by the laws of {{jurisdiction}}.

---

**Contact Information:** 
{{company_name}} 
{{company_address}} 
Email: {{contact_email}}
`;

const initialVersionHistory: PolicyVersion[] = [
  {
    version: "0.9",
    date: "2024-11-15",
    author: "System",
    changes: "Initial draft created",
    status: "previous",
  },
];

export default function PolicyGenerationDemo() {
  const [activePhase, setActivePhase] = useState<"select" | "generate" | "customize" | "export">(
    "select",
  );
  const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [placeholders, setPlaceholders] = useState<PlaceholderField[]>(companyPlaceholders);
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(-1);
  const [displayedContent, setDisplayedContent] = useState("");
  const [versionHistory, setVersionHistory] = useState<PolicyVersion[]>(initialVersionHistory);
  const [isEditing, setIsEditing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const handleTemplateSelect = (template: PolicyTemplate) => {
    setSelectedTemplate(template);
    addLog(`Selected template: ${template.name}`);
    toast({
      title: "Template Selected",
      description: `${template.name}template ready for generation`,
    });
  };

  const startGeneration = async () => {
    if (!selectedTemplate) return;

    setActivePhase("generate");
    setIsGenerating(true);
    setGenerationProgress(0);
    setPlaceholders(companyPlaceholders.map((p) => ({ ...p, filled: false })));
    setCurrentPlaceholderIndex(-1);
    addLog(`Starting AI generation for ${selectedTemplate.name}...`);
    addLog("Analyzing regulatory requirements...");

    let initialContent = policyContent.replace("{{policy_title}}", selectedTemplate.name);
    setDisplayedContent(initialContent);

    for (let progress = 0; progress <= 30; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setGenerationProgress(progress);
    }

    addLog("Fetching company profile data...");

    for (let progress = 30; progress <= 50; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setGenerationProgress(progress);
    }

    addLog("Auto-filling company-specific details...");

    const progressPerPlaceholder = 45 / companyPlaceholders.length;
    let currentProgress = 50;

    for (let i = 0; i < companyPlaceholders.length; i++) {
      setCurrentPlaceholderIndex(i);
      const placeholder = companyPlaceholders[i];

      addLog(`Substituting ${placeholder.placeholder}...`);

      await new Promise((r) => setTimeout(r, 400));

      setPlaceholders((prev) => prev.map((p, idx) => (idx === i ? { ...p, filled: true } : p)));

      initialContent = initialContent.replace(
        new RegExp(placeholder.placeholder.replace(/[{}]/g, "\\$&"), "g"),
        placeholder.value,
      );
      setDisplayedContent(initialContent);

      currentProgress += progressPerPlaceholder;
      setGenerationProgress(Math.min(currentProgress, 95));

      await new Promise((r) => setTimeout(r, 200));
    }

    setGenerationProgress(100);
    setCurrentPlaceholderIndex(-1);
    setIsGenerating(false);

    const newVersion: PolicyVersion = {
      version: "1.0",
      date: new Date().toISOString().split("T")[0],
      author: "AI Generator",
      changes: "Generated from template with company data",
      status: "current",
    };

    setVersionHistory((prev) => [
      newVersion,
      ...prev.map((v) => ({ ...v, status: "previous" as const })),
    ]);

    addLog("Policy generation complete!");
    addLog(`Created version 1.0 of ${selectedTemplate.name}`);

    toast({
      title: "Policy Generated",
      description: `${selectedTemplate.name}generated successfully`,
    });
  };

  const handleSaveVersion = () => {
    const currentVersion = versionHistory.find((v) => v.status === "current");
    const versionNum = currentVersion ? parseFloat(currentVersion.version) + 0.1 : 1.0;

    const newVersion: PolicyVersion = {
      version: versionNum.toFixed(1),
      date: new Date().toISOString().split("T")[0],
      author: "User Edit",
      changes: "Manual edits saved",
      status: "current",
    };

    setVersionHistory((prev) => [
      newVersion,
      ...prev.map((v) => ({ ...v, status: "previous" as const })),
    ]);

    setHasUnsavedChanges(false);
    setIsEditing(false);
    addLog(`Saved new version ${newVersion.version}`);

    toast({
      title: "Version Saved",
      description: `Version${newVersion.version}saved to version`,
    });
  };

  const handleExport = async (format: "word" | "pdf") => {
    setActivePhase("export");
    setIsExporting(true);
    setExportProgress(0);

    addLog(`Exporting policy as ${format.toUpperCase()}...`);

    for (let progress = 0; progress <= 100; progress += 10) {
      await new Promise((r) => setTimeout(r, 150));
      setExportProgress(progress);
    }

    setIsExporting(false);
    addLog(`Export complete: ${selectedTemplate?.name}.${format}`);

    toast({
      title: "Export Complete",
      description: `${selectedTemplate?.name}exported as${format.toUpperCase()}`,
    });
  };

  const handleReset = () => {
    setActivePhase("select");
    setSelectedTemplate(null);
    setIsGenerating(false);
    setGenerationProgress(0);
    setPlaceholders(companyPlaceholders.map((p) => ({ ...p, filled: false })));
    setCurrentPlaceholderIndex(-1);
    setDisplayedContent("");
    setVersionHistory(initialVersionHistory);
    setIsEditing(false);
    setHasUnsavedChanges(false);
    setExportProgress(0);
    setIsExporting(false);
    setLogs([]);
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "core":
        return (
          <Badge variant="default" data-testid={`badge-category-${category}`}>
            Core
          </Badge>
        );
      case "operational":
        return (
          <Badge variant="secondary" data-testid={`badge-category-${category}`}>
            Operational
          </Badge>
        );
      case "technical":
        return (
          <Badge className="bg-blue-600 text-white" data-testid={`badge-category-${category}`}>
            Technical
          </Badge>
        );
      case "specialized":
        return (
          <Badge className="bg-purple-600 text-white" data-testid={`badge-category-${category}`}>
            Specialized
          </Badge>
        );
      default:
        return <Badge variant="outline">{category}</Badge>;
    }
  };

  const completedPhases = {
    select: selectedTemplate !== null,
    generate: generationProgress === 100,
    customize: versionHistory.some((v) => v.author === "User Edit"),
    export: exportProgress === 100,
  };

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
                  Policy Generation & Editing Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  AI-powered policy creation with version control
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Wand2 className="h-3 w-3 mr-1" /> Demo Mode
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {" "}
          <Card className={activePhase === "select" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <FileText className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Select
                </CardTitle>{" "}
                {completedPhases.select && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Choose a policy template</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("select")}
                variant={activePhase === "select" ? "default" : "outline"}
                data-testid="button-phase-select"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "generate" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Wand2 className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Generate
                </CardTitle>{" "}
                {completedPhases.generate && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">AI auto-fills details</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("generate")}
                variant={activePhase === "generate" ? "default" : "outline"}
                disabled={!selectedTemplate}
                data-testid="button-phase-generate"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "customize" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Edit3 className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Customize
                </CardTitle>{" "}
                {completedPhases.customize && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Edit with version control</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("customize")}
                variant={activePhase === "customize" ? "default" : "outline"}
                disabled={generationProgress !== 100}
                data-testid="button-phase-customize"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "export" ? "ring-2 ring-primary" : ""}>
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
                  Export
                </CardTitle>{" "}
                {completedPhases.export && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Download as Word/PDF</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("export")}
                variant={activePhase === "export" ? "default" : "outline"}
                disabled={generationProgress !== 100}
                data-testid="button-phase-export"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2">
            {" "}
            {activePhase === "select" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Policy Templates</CardTitle>{" "}
                      <CardDescription>
                        Select from 17 pre-built compliance policy
                      </CardDescription>{" "}
                    </div>{" "}
                    {selectedTemplate && (
                      <Button onClick={startGeneration} data-testid="button-start-generation">
                        {" "}
                        <Play className="h-4 w-4 mr-2" /> Generate Policy
                      </Button>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {" "}
                    {policyTemplates.map((template) => (
                      <div
                        key={template.id}
                        className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition-colors ${
                          selectedTemplate?.id === template.id
                            ? "ring-2 ring-primary bg-primary/5"
                            : "hover-elevate"
                        }`}
                        onClick={() => handleTemplateSelect(template)}
                        data-testid={`template-card-${template.id}`}
                      >
                        {" "}
                        <div className="p-2 rounded-md bg-muted flex-shrink-0">
                          {" "}
                          <template.icon className="h-5 w-5" />{" "}
                        </div>{" "}
                        <div className="min-w-0 flex-1">
                          {" "}
                          <div className="font-medium text-sm truncate">{template.name}</div>{" "}
                          <div className="text-xs text-muted-foreground truncate">
                            {template.description}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          {" "}
                          {getCategoryBadge(template.category)}
                          <span className="text-xs text-muted-foreground">
                            {template.estimatedTime}
                          </span>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                  {selectedTemplate && (
                    <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-md">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="p-2 rounded-md bg-primary/10">
                          {" "}
                          <selectedTemplate.icon className="h-5 w-5 text-primary" />{" "}
                        </div>{" "}
                        <div className="flex-1">
                          {" "}
                          <div className="font-medium">{selectedTemplate.name}</div>{" "}
                          <div className="text-sm text-muted-foreground">
                            {selectedTemplate.description}
                          </div>{" "}
                        </div>{" "}
                        <Button onClick={startGeneration} data-testid="button-generate-selected">
                          {" "}
                          <Wand2 className="h-4 w-4 mr-2" /> Generate with AI
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "generate" && (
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
                        {selectedTemplate && <selectedTemplate.icon className="h-5 w-5" />}
                        {selectedTemplate?.name}
                      </CardTitle>{" "}
                      <CardDescription>AI is generating your policy with</CardDescription>{" "}
                    </div>{" "}
                    {isGenerating && (
                      <Badge variant="secondary">
                        {" "}
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Generating...
                      </Badge>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="mb-4">
                    {" "}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {" "}
                      <span className="text-sm font-medium">Generation Progress</span>{" "}
                      <span className="text-sm text-muted-foreground">
                        {Math.round(generationProgress)}%
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={generationProgress}
                      className="h-2"
                      data-testid="progress-generation"
                    />{" "}
                  </div>{" "}
                  {isGenerating && (
                    <div className="mb-4 p-3 bg-muted rounded-md">
                      {" "}
                      <div className="text-sm font-medium mb-2">Placeholder Substitution</div>{" "}
                      <div className="grid grid-cols-2 gap-2">
                        {" "}
                        {placeholders.map((p, idx) => (
                          <div
                            key={p.placeholder}
                            className={`flex items-center gap-2 text-xs p-2 rounded ${
                              idx === currentPlaceholderIndex
                                ? "bg-primary/20 text-primary"
                                : p.filled
                                  ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                                  : "bg-background"
                            }`}
                            data-testid={`placeholder-${idx}`}
                          >
                            {" "}
                            {p.filled ? (
                              <CheckCircle2 className="h-3 w-3 flex-shrink-0" />
                            ) : idx === currentPlaceholderIndex ? (
                              <RefreshCw className="h-3 w-3 animate-spin flex-shrink-0" />
                            ) : (
                              <div className="h-3 w-3 rounded-full border flex-shrink-0" />
                            )}
                            <span className="truncate">
                              {" "}
                              {p.placeholder} → {p.filled ? p.value : "..."}
                            </span>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>
                  )}
                  <div className="border rounded-md">
                    {" "}
                    <div className="flex items-center justify-between gap-2 p-3 border-b bg-muted/50">
                      {" "}
                      <span className="text-sm font-medium">Policy Preview</span>{" "}
                      {generationProgress === 100 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActivePhase("customize")}
                          data-testid="button-proceed-customize"
                        >
                          {" "}
                          <Edit3 className="h-4 w-4 mr-2" /> Customize
                        </Button>
                      )}
                    </div>{" "}
                    <ScrollArea className="h-[400px]">
                      {" "}
                      <div
                        ref={contentRef}
                        className="p-4 font-mono text-xs whitespace-pre-wrap"
                        data-testid="policy-preview-content"
                      >
                        {" "}
                        {displayedContent || "Policy content will appear here..."}
                      </div>{" "}
                    </ScrollArea>{" "}
                  </div>{" "}
                  {generationProgress === 100 && (
                    <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <CheckCircle2 className="h-5 w-5 text-green-600" />{" "}
                        <span className="font-medium">Policy generated successfully!</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground mt-1">
                        All placeholders have been filled with company
                      </p>{" "}
                      <div className="flex gap-2 mt-3">
                        {" "}
                        <Button
                          onClick={() => setActivePhase("customize")}
                          data-testid="button-to-customize"
                        >
                          {" "}
                          <Edit3 className="h-4 w-4 mr-2" /> Customize Policy
                        </Button>{" "}
                        <Button
                          variant="outline"
                          onClick={() => setActivePhase("export")}
                          data-testid="button-to-export"
                        >
                          {" "}
                          <Download className="h-4 w-4 mr-2" /> Export
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "customize" && (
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
                        <Edit3 className="h-5 w-5" /> Policy Editor
                      </CardTitle>{" "}
                      <CardDescription>
                        Edit your policy content with automatic
                      </CardDescription>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {hasUnsavedChanges && (
                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                          {" "}
                          Unsaved Changes
                        </Badge>
                      )}
                      <Button
                        variant={isEditing ? "default" : "outline"}
                        onClick={() => {
                          if (isEditing) {
                            setHasUnsavedChanges(true);
                          }
                          setIsEditing(!isEditing);
                        }}
                        data-testid="button-toggle-edit"
                      >
                        {" "}
                        <Edit3 className="h-4 w-4 mr-2" /> {isEditing ? "Editing..." : "Edit"}
                      </Button>{" "}
                      {hasUnsavedChanges && (
                        <Button onClick={handleSaveVersion} data-testid="button-save-version">
                          {" "}
                          <Save className="h-4 w-4 mr-2" /> Save Version
                        </Button>
                      )}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="border rounded-md">
                    {" "}
                    <div className="flex items-center justify-between gap-2 p-3 border-b bg-muted/50">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <span className="text-sm font-medium">{selectedTemplate?.name}</span>{" "}
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          v{versionHistory.find((v) => v.status === "current")?.version || "1.0"}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <ScrollArea className="h-[400px]">
                      {" "}
                      <div
                        className={`p-4 font-mono text-xs whitespace-pre-wrap ${
                          isEditing ? "bg-yellow-50/50 dark:bg-yellow-950/10" : ""
                        }`}
                        contentEditable={isEditing}
                        suppressContentEditableWarning
                        onInput={() => setHasUnsavedChanges(true)}
                        data-testid="policy-editor-content"
                      >
                        {" "}
                        {displayedContent}
                      </div>{" "}
                    </ScrollArea>{" "}
                  </div>{" "}
                  <div className="mt-4 flex gap-2">
                    {" "}
                    <Button
                      variant="outline"
                      onClick={() => setActivePhase("export")}
                      data-testid="button-proceed-export"
                    >
                      {" "}
                      <ArrowRight className="h-4 w-4 mr-2" /> Proceed to Export
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "export" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Download className="h-5 w-5" /> Export Policy
                    </CardTitle>{" "}
                    <CardDescription>
                      Download your policy in your preferred format
                    </CardDescription>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {" "}
                    <div
                      className="p-6 border rounded-md text-center cursor-pointer hover-elevate"
                      onClick={() => handleExport("word")}
                      data-testid="export-option-word"
                    >
                      {" "}
                      <div className="inline-flex items-center justify-center p-4 rounded-full bg-blue-100 dark:bg-blue-950 mb-4">
                        {" "}
                        <FileType className="h-8 w-8 text-blue-600" />{" "}
                      </div>{" "}
                      <h3 className="font-medium mb-1">Microsoft Word</h3>{" "}
                      <p className="text-sm text-muted-foreground mb-4">Editable .docx format</p>{" "}
                      <Button
                        variant="outline"
                        disabled={isExporting}
                        data-testid="button-export-word"
                      >
                        {" "}
                        <FileDown className="h-4 w-4 mr-2" /> Download .docx
                      </Button>{" "}
                    </div>{" "}
                    <div
                      className="p-6 border rounded-md text-center cursor-pointer hover-elevate"
                      onClick={() => handleExport("pdf")}
                      data-testid="export-option-pdf"
                    >
                      {" "}
                      <div className="inline-flex items-center justify-center p-4 rounded-full bg-red-100 dark:bg-red-950 mb-4">
                        {" "}
                        <FileText className="h-8 w-8 text-red-600" />{" "}
                      </div>{" "}
                      <h3 className="font-medium mb-1">PDF Document</h3>{" "}
                      <p className="text-sm text-muted-foreground mb-4">Print-ready format</p>{" "}
                      <Button
                        variant="outline"
                        disabled={isExporting}
                        data-testid="button-export-pdf"
                      >
                        {" "}
                        <FileDown className="h-4 w-4 mr-2" /> Download .pdf
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                  {isExporting && (
                    <div className="mb-4">
                      {" "}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {" "}
                        <span className="text-sm font-medium">Exporting...</span>{" "}
                        <span className="text-sm text-muted-foreground">
                          {exportProgress}%
                        </span>{" "}
                      </div>{" "}
                      <Progress
                        value={exportProgress}
                        className="h-2"
                        data-testid="progress-export"
                      />{" "}
                    </div>
                  )}
                  {exportProgress === 100 && (
                    <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <CheckCircle2 className="h-5 w-5 text-green-600" />{" "}
                        <span className="font-medium">Export complete!</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground mt-1">
                        Your policy document has been downloaded
                      </p>{" "}
                    </div>
                  )}
                  <div className="mt-6 p-4 border rounded-md">
                    {" "}
                    <h4 className="font-medium mb-3">Export Summary</h4>{" "}
                    <div className="space-y-2 text-sm">
                      {" "}
                      <div className="flex justify-between gap-4">
                        {" "}
                        <span className="text-muted-foreground">Policy:</span>{" "}
                        <span className="font-medium">{selectedTemplate?.name}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between gap-4">
                        {" "}
                        <span className="text-muted-foreground">Version:</span>{" "}
                        <span className="font-medium">
                          v{versionHistory.find((v) => v.status === "current")?.version}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex justify-between gap-4">
                        {" "}
                        <span className="text-muted-foreground">Total Versions:</span>{" "}
                        <span className="font-medium">{versionHistory.length}</span>{" "}
                      </div>{" "}
                      <div className="flex justify-between gap-4">
                        {" "}
                        <span className="text-muted-foreground">Last Modified:</span>{" "}
                        <span className="font-medium">{versionHistory[0]?.date}</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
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
                  <History className="h-4 w-4" /> Version History
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[200px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {versionHistory.map((version, index) => (
                      <div
                        key={`${version.version}-${index}`}
                        className={`p-3 border rounded-md ${
                          version.status === "current" ? "bg-primary/5 border-primary/20" : ""
                        }`}
                        data-testid={`version-${version.version}`}
                      >
                        {" "}
                        <div className="flex items-center justify-between gap-2 mb-1">
                          {" "}
                          <span className="font-medium text-sm">v{version.version}</span>{" "}
                          {version.status === "current" && (
                            <Badge variant="default" className="text-xs">
                              Current
                            </Badge>
                          )}
                        </div>{" "}
                        <div className="text-xs text-muted-foreground">{version.date}</div>{" "}
                        <div className="text-xs text-muted-foreground">{version.author}</div>{" "}
                        <div className="text-xs mt-1">{version.changes}</div>{" "}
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
                <ScrollArea className="h-[300px]">
                  {" "}
                  <div className="space-y-1 font-mono text-xs">
                    {" "}
                    {logs.length === 0 ? (
                      <div className="text-muted-foreground">Select a template to begin...</div>
                    ) : (
                      logs.map((log, index) => (
                        <div
                          key={index}
                          className="text-muted-foreground"
                          data-testid={`log-${index}`}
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
            {selectedTemplate && (
              <Card>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-lg">Selected Template</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="flex items-center gap-3 mb-3">
                    {" "}
                    <div className="p-2 rounded-md bg-primary/10">
                      {" "}
                      <selectedTemplate.icon className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-sm">{selectedTemplate.name}</div>{" "}
                      <div className="text-xs text-muted-foreground">
                        {selectedTemplate.category}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>{" "}
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    {" "}
                    <Clock className="h-3 w-3" /> Estimated time: {selectedTemplate.estimatedTime}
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
