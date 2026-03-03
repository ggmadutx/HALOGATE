import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import {
  Scale,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  ArrowRight,
  ExternalLink,
  BookOpen,
  ChevronRight,
  Lock,
  Bell,
  Database,
  Globe,
  Building2,
  Gavel,
  FileCheck,
  ArrowLeft
} from "lucide-react";

interface LegalBasis {
  id: string;
  name: string;
  article: string;
  description: string;
  examples: string[];
  conditions: string[];
}

interface DataSubjectRight {
  id: string;
  name: string;
  article: string;
  description: string;
  slaDays: number;
  processingSteps: string[];
}

interface ComplianceRequirement {
  id: string;
  name: string;
  article: string;
  description: string;
  status: "compliant" | "partial" | "non_compliant" | "not_applicable";
  priority: "high" | "medium" | "low";
}

const legalBases: LegalBasis[] = [
  {
    id: "consent",
    name: "Consent",
    article: "Article 6(1)(a)",
    description: "The data subject has given consent to the processing of personal data for one or more specific purposes.",
    examples: ["Marketing communications", "Newsletter subscriptions", "Cookie tracking"],
    conditions: ["Must be freely given", "Must be specific", "Must be informed", "Must be unambiguous", "Must be withdrawable"]
  },
  {
    id: "contract",
    name: "Contractual Necessity",
    article: "Article 6(1)(b)",
    description: "Processing is necessary for the performance of a contract to which the data subject is party.",
    examples: ["Order processing", "Account creation", "Service delivery"],
    conditions: ["Contract must exist", "Processing must be necessary", "Cannot be used for additional purposes"]
  },
  {
    id: "legal_obligation",
    name: "Legal Obligation",
    article: "Article 6(1)(c)",
    description: "Processing is necessary for compliance with a legal obligation to which the controller is subject.",
    examples: ["Tax reporting", "Employment records", "Anti-money laundering"],
    conditions: ["Must be EU or Member State law", "Must be clear and precise", "Must be foreseeable"]
  },
  {
    id: "vital_interests",
    name: "Vital Interests",
    article: "Article 6(1)(d)",
    description: "Processing is necessary to protect the vital interests of the data subject or another natural person.",
    examples: ["Medical emergencies", "Humanitarian crises", "Life-threatening situations"],
    conditions: ["Must be life or death situation", "No other legal basis available", "Limited scope"]
  },
  {
    id: "public_task",
    name: "Public Task",
    article: "Article 6(1)(e)",
    description: "Processing is necessary for the performance of a task carried out in the public interest.",
    examples: ["Public health monitoring", "Statistical research", "Government services"],
    conditions: ["Must be official authority", "Must be in public interest", "Proportionate processing"]
  },
  {
    id: "legitimate_interest",
    name: "Legitimate Interests",
    article: "Article 6(1)(f)",
    description: "Processing is necessary for the purposes of the legitimate interests pursued by the controller or third party.",
    examples: ["Fraud prevention", "Network security", "Direct marketing (with opt-out)"],
    conditions: ["Must conduct LIA", "Balance against data subject rights", "Cannot override fundamental rights"]
  }
];

const dataSubjectRights: DataSubjectRight[] = [
  {
    id: "access",
    name: "Right of Access",
    article: "Article 15",
    description: "Data subjects have the right to obtain confirmation as to whether personal data is being processed and access to that data.",
    slaDays: 30,
    processingSteps: ["Verify identity", "Locate all data", "Compile response", "Provide copy"]
  },
  {
    id: "rectification",
    name: "Right to Rectification",
    article: "Article 16",
    description: "Data subjects have the right to have inaccurate personal data corrected and incomplete data completed.",
    slaDays: 30,
    processingSteps: ["Verify identity", "Validate correction request", "Update records", "Confirm changes"]
  },
  {
    id: "erasure",
    name: "Right to Erasure",
    article: "Article 17",
    description: "Data subjects have the right to have their personal data erased ('right to be forgotten').",
    slaDays: 30,
    processingSteps: ["Verify identity", "Assess legal basis", "Erase data", "Notify third parties"]
  },
  {
    id: "restriction",
    name: "Right to Restriction",
    article: "Article 18",
    description: "Data subjects have the right to restrict the processing of their personal data.",
    slaDays: 30,
    processingSteps: ["Verify identity", "Assess grounds", "Implement restriction", "Document restriction"]
  },
  {
    id: "portability",
    name: "Right to Data Portability",
    article: "Article 20",
    description: "Data subjects have the right to receive their personal data in a structured, commonly used format.",
    slaDays: 30,
    processingSteps: ["Verify identity", "Extract data", "Format as JSON/CSV", "Secure transfer"]
  },
  {
    id: "objection",
    name: "Right to Object",
    article: "Article 21",
    description: "Data subjects have the right to object to processing based on legitimate interests or direct marketing.",
    slaDays: 30,
    processingSteps: ["Verify identity", "Assess objection", "Cease processing", "Document decision"]
  },
  {
    id: "automated",
    name: "Automated Decision-Making",
    article: "Article 22",
    description: "Data subjects have the right not to be subject to decisions based solely on automated processing.",
    slaDays: 30,
    processingSteps: ["Identify automated decisions", "Provide human review", "Explain logic", "Allow contest"]
  }
];

const complianceRequirements: ComplianceRequirement[] = [
  { id: "lawfulness", name: "Lawful Processing", article: "Art. 5(1)(a)", description: "Processing must be lawful, fair, and transparent", status: "compliant", priority: "high" },
  { id: "purpose_limitation", name: "Purpose Limitation", article: "Art. 5(1)(b)", description: "Data collected for specified, explicit purposes only", status: "compliant", priority: "high" },
  { id: "data_minimization", name: "Data Minimization", article: "Art. 5(1)(c)", description: "Only collect data that is adequate and relevant", status: "partial", priority: "high" },
  { id: "accuracy", name: "Accuracy", article: "Art. 5(1)(d)", description: "Personal data must be accurate and kept up to date", status: "compliant", priority: "medium" },
  { id: "storage_limitation", name: "Storage Limitation", article: "Art. 5(1)(e)", description: "Data kept no longer than necessary", status: "partial", priority: "medium" },
  { id: "integrity", name: "Integrity & Confidentiality", article: "Art. 5(1)(f)", description: "Appropriate security measures in place", status: "compliant", priority: "high" },
  { id: "accountability", name: "Accountability", article: "Art. 5(2)", description: "Controller must demonstrate compliance", status: "compliant", priority: "high" },
  { id: "dpo", name: "Data Protection Officer", article: "Art. 37-39", description: "DPO appointed where required", status: "compliant", priority: "medium" },
  { id: "dpia", name: "Data Protection Impact Assessment", article: "Art. 35", description: "DPIA conducted for high-risk processing", status: "partial", priority: "high" },
  { id: "breach_notification", name: "Breach Notification", article: "Art. 33-34", description: "72-hour breach notification to supervisory authority", status: "compliant", priority: "high" },
  { id: "international_transfers", name: "International Transfers", article: "Art. 44-49", description: "Appropriate safeguards for cross-border data transfers", status: "partial", priority: "high" },
  { id: "records", name: "Records of Processing", article: "Art. 30", description: "Maintain records of processing activities (ROPA)", status: "compliant", priority: "medium" }
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "compliant":
      return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20"><CheckCircle className="h-3 w-3 mr-1" />Compliant</Badge>;
    case "partial":
      return <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20"><Clock className="h-3 w-3 mr-1" />Partial</Badge>;
    case "non_compliant":
      return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20"><AlertTriangle className="h-3 w-3 mr-1" />Non-Compliant</Badge>;
    default:
      return <Badge variant="outline">N/A</Badge>;
  }
};

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "high":
      return <Badge variant="secondary" className="text-xs">High Priority</Badge>;
    case "medium":
      return <Badge variant="secondary" className="text-xs">Medium</Badge>;
    case "low":
      return <Badge variant="secondary" className="text-xs">Low</Badge>;
    default:
      return null;
  }
};

export default function GdprCompliance() {
  const [activeTab, setActiveTab] = useState("overview");
  
  const compliantCount = complianceRequirements.filter(r => r.status === "compliant").length;
  const partialCount = complianceRequirements.filter(r => r.status === "partial").length;
  const totalRequirements = complianceRequirements.length;
  const complianceScore = Math.round((compliantCount + partialCount * 0.5) / totalRequirements * 100);

  return (
    <div className="flex-1 p-8 space-y-8 overflow-auto">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" data-testid="button-back-regional" asChild>
            <Link href="/regional-compliance">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Scale className="h-7 w-7 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold" data-testid="text-gdpr-title">GDPR Compliance</h1>
                <p className="text-muted-foreground mt-1">General Data Protection Regulation - European Union</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" asChild data-testid="button-gdpr-guide">
            <a href="https://gdpr.eu" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Official GDPR Text
            </a>
          </Button>
          <Button data-testid="button-manage-dsars" asChild>
            <Link href="/dsar">
              <Users className="h-4 w-4 mr-2" />
              Manage DSARs
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Scale className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Compliance Score</p>
                <p className="text-3xl font-bold mt-1" data-testid="text-gdpr-score">{complianceScore}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-emerald-500/10">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Compliant</p>
                <p className="text-3xl font-bold mt-1" data-testid="text-compliant-count">{compliantCount}/{totalRequirements}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-500/10">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Partial</p>
                <p className="text-3xl font-bold mt-1" data-testid="text-partial-count">{partialCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Data Subject Rights</p>
                <p className="text-3xl font-bold mt-1" data-testid="text-rights-count">{dataSubjectRights.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="legal-bases" data-testid="tab-legal-bases">Legal Bases</TabsTrigger>
          <TabsTrigger value="rights" data-testid="tab-rights">Data Subject Rights</TabsTrigger>
          <TabsTrigger value="requirements" data-testid="tab-requirements">Requirements</TabsTrigger>
          <TabsTrigger value="resources" data-testid="tab-resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 mt-6">
          <div className="grid gap-8 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gavel className="h-5 w-5" />
                  Regulation Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Effective Date</p>
                    <p className="font-medium">May 25, 2018</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Jurisdiction</p>
                    <p className="font-medium">European Union + EEA</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Supervisory Authority</p>
                    <p className="font-medium">National DPAs</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Max Fine</p>
                    <p className="font-medium text-red-600">4% of Global Turnover</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Description</p>
                  <p className="text-sm">
                    The General Data Protection Regulation (GDPR) is a comprehensive data protection law that governs 
                    the collection, use, and processing of personal data of individuals in the European Union. It 
                    establishes strict requirements for consent, data subject rights, breach notification, and 
                    cross-border data transfers.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5" />
                  Compliance Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Overall Compliance</span>
                    <span className="text-sm text-muted-foreground">{complianceScore}%</span>
                  </div>
                  <Progress value={complianceScore} className="h-2" />
                </div>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm">Fully Compliant</span>
                    </div>
                    <span className="text-sm font-medium">{compliantCount} requirements</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span className="text-sm">Partial Compliance</span>
                    </div>
                    <span className="text-sm font-medium">{partialCount} requirements</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-sm">Non-Compliant</span>
                    </div>
                    <span className="text-sm font-medium">{totalRequirements - compliantCount - partialCount} requirements</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Key GDPR Obligations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock className="h-4 w-4 text-primary" />
                    <span className="font-medium">72-Hour Breach Notification</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Notify supervisory authority within 72 hours of becoming aware of a personal data breach.
                  </p>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-medium">Data Subject Rights</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Respond to data subject requests within 30 days (extendable to 90 days for complex requests).
                  </p>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="h-4 w-4 text-primary" />
                    <span className="font-medium">Cross-Border Transfers</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Ensure adequate safeguards (SCCs, BCRs, adequacy decisions) for international data transfers.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="legal-bases" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Article 6 - Lawful Bases for Processing</CardTitle>
              <CardDescription>
                Processing of personal data requires at least one lawful basis under GDPR Article 6
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-5 pr-4">
                  {legalBases.map((basis) => (
                    <div key={basis.id} className="p-5 rounded-lg border">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold">{basis.name}</h4>
                          <p className="text-sm text-muted-foreground">{basis.article}</p>
                        </div>
                        <Badge variant="outline">{basis.id.toUpperCase()}</Badge>
                      </div>
                      <p className="text-sm mb-4">{basis.description}</p>
                      <div className="grid gap-6 md:grid-cols-2">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-3">EXAMPLES</p>
                          <ul className="space-y-2">
                            {basis.examples.map((example, i) => (
                              <li key={i} className="text-sm flex items-center gap-2">
                                <ChevronRight className="h-3 w-3 text-muted-foreground" />
                                {example}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-3">CONDITIONS</p>
                          <ul className="space-y-2">
                            {basis.conditions.map((condition, i) => (
                              <li key={i} className="text-sm flex items-center gap-2">
                                <CheckCircle className="h-3 w-3 text-emerald-600" />
                                {condition}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rights" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Data Subject Rights (Chapter 3)</CardTitle>
              <CardDescription>
                Rights granted to data subjects under GDPR Articles 12-22
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-5 pr-4">
                  {dataSubjectRights.map((right) => (
                    <div key={right.id} className="p-5 rounded-lg border">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-base">{right.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{right.article}</p>
                        </div>
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                          <Clock className="h-3 w-3 mr-1" />
                          {right.slaDays} days SLA
                        </Badge>
                      </div>
                      <p className="text-sm mb-4">{right.description}</p>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-3">PROCESSING STEPS</p>
                        <div className="flex flex-wrap gap-2">
                          {right.processingSteps.map((step, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {i + 1}. {step}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requirements" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Requirements Checklist</CardTitle>
              <CardDescription>
                Track your organization's compliance with key GDPR requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-4 pr-4">
                  {complianceRequirements.map((req) => (
                    <div key={req.id} className="p-5 rounded-lg border flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium text-base">{req.name}</h4>
                          {getPriorityBadge(req.priority)}
                        </div>
                        <p className="text-sm text-muted-foreground">{req.article} - {req.description}</p>
                      </div>
                      {getStatusBadge(req.status)}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Documentation & Guides
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-between" data-testid="button-gdpr-guide-internal" asChild>
                  <Link href="/guides/gdpr">
                    GDPR Compliance Guide
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-dpia" asChild>
                  <Link href="/dpia">
                    Data Protection Impact Assessment
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-ropa" asChild>
                  <Link href="/ropa-generator">
                    Records of Processing Activities
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-legal-basis" asChild>
                  <Link href="/legal-basis">
                    Legal Basis Justification
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-between" data-testid="button-dsar-mgmt" asChild>
                  <Link href="/dsar">
                    Manage Data Subject Requests
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-consent" asChild>
                  <Link href="/consent-hub">
                    Consent Management
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-breach" asChild>
                  <Link href="/incident-hub?tab=breach">
                    Breach Notification
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="button-inventory" asChild>
                  <Link href="/data-inventory">
                    Data Inventory
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ExternalLink className="h-5 w-5" />
                External Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-3">
                <a 
                  href="https://gdpr.eu" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border hover-elevate flex items-center gap-3"
                >
                  <Globe className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">GDPR.eu</p>
                    <p className="text-sm text-muted-foreground">Official GDPR Text</p>
                  </div>
                </a>
                <a 
                  href="https://edpb.europa.eu" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border hover-elevate flex items-center gap-3"
                >
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">EDPB</p>
                    <p className="text-sm text-muted-foreground">European Data Protection Board</p>
                  </div>
                </a>
                <a 
                  href="https://ico.org.uk/for-organisations/guide-to-data-protection/guide-to-the-general-data-protection-regulation-gdpr/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border hover-elevate flex items-center gap-3"
                >
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">ICO Guide</p>
                    <p className="text-sm text-muted-foreground">UK ICO GDPR Guide</p>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
