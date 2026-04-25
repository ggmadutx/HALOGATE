import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  Plug,
  Zap,
  Grid3X3,
  Shield,
  Cloud,
  Users,
  Code,
  MessageSquare,
  DollarSign,
  Building2,
  Database,
  FileText,
  BarChart3,
  Lock,
  Network,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import {
  SiOkta,
  SiAuth0,
  SiAmazon,
  SiGooglecloud,
  SiDatadog,
  SiGithub,
  SiGitlab,
  SiSlack,
  SiJira,
  SiConfluence,
  SiDocker,
  SiTerraform,
  SiKubernetes,
  SiSalesforce,
  SiHubspot,
  SiMailchimp,
  SiZoom,
  SiElasticsearch,
  SiSnyk,
  SiSonarqube,
} from "react-icons/si";

type IntegrationStatus = "available" | "beta";

interface Integration {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  status: IntegrationStatus;
  description: string;
  icon?: React.ReactNode;
}

const categoryConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  identity: { label: "Identity & Access", icon: <Shield className="h-4 w-4" /> },
  cloud: { label: "Cloud Platforms", icon: <Cloud className="h-4 w-4" /> },
  security: { label: "Security Tools", icon: <Lock className="h-4 w-4" /> },
  endpoint: { label: "Endpoint Security", icon: <Shield className="h-4 w-4" /> },
  network: { label: "Network Security", icon: <Network className="h-4 w-4" /> },
  dev_tools: { label: "DevOps", icon: <Code className="h-4 w-4" /> },
  hr: { label: "HR Systems", icon: <Users className="h-4 w-4" /> },
  crm: { label: "CRM", icon: <Building2 className="h-4 w-4" /> },
  communication: { label: "Communication", icon: <MessageSquare className="h-4 w-4" /> },
  grc: { label: "GRC Platforms", icon: <FileText className="h-4 w-4" /> },
  analytics: { label: "Analytics & SIEM", icon: <BarChart3 className="h-4 w-4" /> },
  dlp: { label: "Data Discovery & DLP", icon: <Database className="h-4 w-4" /> },
  infrastructure: { label: "Infrastructure", icon: <Grid3X3 className="h-4 w-4" /> },
  marketing: { label: "Marketing", icon: <Mail className="h-4 w-4" /> },
  document_management: { label: "Document Management", icon: <FileText className="h-4 w-4" /> },
  financial: { label: "Financial", icon: <DollarSign className="h-4 w-4" /> },
};

const integrations: Integration[] = [
  {
    id: "okta",
    name: "Okta",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Enterprise identity and access management with SSO and",
    icon: <SiOkta className="h-6 w-6" />,
  },
  {
    id: "azure_ad",
    name: "Azure Active Directory",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Microsoft cloud identity with conditional access",
  },
  {
    id: "auth0",
    name: "Auth0",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Flexible authentication and authorization platform",
    icon: <SiAuth0 className="h-6 w-6" />,
  },
  {
    id: "onelogin",
    name: "OneLogin",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Cloud identity with SSO, MFA, and provisioning",
  },
  {
    id: "ping_identity",
    name: "Ping Identity",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Intelligent authentication and authorization",
  },
  {
    id: "jumpcloud",
    name: "JumpCloud",
    category: "identity",
    categoryLabel: "Identity & Access",
    status: "available",
    description: "Open directory with unified identity management",
  },

  {
    id: "aws",
    name: "AWS",
    category: "cloud",
    categoryLabel: "Cloud Platforms",
    status: "available",
    description: "Amazon Web Services with Security Hub and CloudTrail",
    icon: <SiAmazon className="h-6 w-6" />,
  },
  {
    id: "gcp",
    name: "Google Cloud Platform",
    category: "cloud",
    categoryLabel: "Cloud Platforms",
    status: "available",
    description: "Google Cloud with Security Command Center",
    icon: <SiGooglecloud className="h-6 w-6" />,
  },
  {
    id: "azure",
    name: "Microsoft Azure",
    category: "cloud",
    categoryLabel: "Cloud Platforms",
    status: "available",
    description: "Azure with Defender for Cloud and Policy",
  },

  {
    id: "crowdstrike",
    name: "CrowdStrike",
    category: "endpoint",
    categoryLabel: "Endpoint Security",
    status: "available",
    description: "Cloud-native endpoint protection with EDR",
  },
  {
    id: "sentinelone",
    name: "SentinelOne",
    category: "endpoint",
    categoryLabel: "Endpoint Security",
    status: "available",
    description: "Autonomous AI-powered endpoint protection",
  },
  {
    id: "carbon_black",
    name: "Carbon Black",
    category: "endpoint",
    categoryLabel: "Endpoint Security",
    status: "available",
    description: "Behavioral EDR and workload protection",
  },

  {
    id: "palo_alto",
    name: "Palo Alto Networks",
    category: "network",
    categoryLabel: "Network Security",
    status: "available",
    description: "Next-gen firewall with Prisma Cloud and Cortex XDR",
  },
  {
    id: "cisco_umbrella",
    name: "Cisco Umbrella",
    category: "network",
    categoryLabel: "Network Security",
    status: "available",
    description: "DNS-layer protection and secure web gateway",
  },

  {
    id: "splunk",
    name: "Splunk",
    category: "security",
    categoryLabel: "Security Tools",
    status: "available",
    description: "Enterprise SIEM with security analytics and SOAR",
  },
  {
    id: "qualys",
    name: "Qualys",
    category: "security",
    categoryLabel: "Security Tools",
    status: "available",
    description: "Vulnerability management and compliance platform",
  },
  {
    id: "tenable",
    name: "Tenable",
    category: "security",
    categoryLabel: "Security Tools",
    status: "available",
    description: "Exposure management with vulnerability scanning",
  },
  {
    id: "hashicorp_vault",
    name: "HashiCorp Vault",
    category: "security",
    categoryLabel: "Security Tools",
    status: "available",
    description: "Secrets management and encryption-as-a-service",
  },

  {
    id: "datadog",
    name: "Datadog",
    category: "analytics",
    categoryLabel: "Analytics & SIEM",
    status: "available",
    description: "Cloud monitoring with SIEM capabilities",
    icon: <SiDatadog className="h-6 w-6" />,
  },
  {
    id: "new_relic",
    name: "New Relic",
    category: "analytics",
    categoryLabel: "Analytics & SIEM",
    status: "available",
    description: "Full-stack observability with security monitoring",
  },
  {
    id: "sumo_logic",
    name: "Sumo Logic",
    category: "analytics",
    categoryLabel: "Analytics & SIEM",
    status: "available",
    description: "Cloud-native machine data analytics",
  },
  {
    id: "elastic_elk",
    name: "Elastic (ELK Stack)",
    category: "analytics",
    categoryLabel: "Analytics & SIEM",
    status: "available",
    description: "SIEM, observability, and security analytics",
    icon: <SiElasticsearch className="h-6 w-6" />,
  },

  {
    id: "servicenow_grc",
    name: "ServiceNow GRC",
    category: "grc",
    categoryLabel: "GRC Platforms",
    status: "available",
    description: "Integrated risk management platform",
  },
  {
    id: "archer",
    name: "RSA Archer",
    category: "grc",
    categoryLabel: "GRC Platforms",
    status: "available",
    description: "Enterprise GRC for policies and risks",
  },
  {
    id: "logicgate",
    name: "LogicGate",
    category: "grc",
    categoryLabel: "GRC Platforms",
    status: "available",
    description: "Agile GRC with workflow automation",
  },
  {
    id: "onspring",
    name: "OnSpring",
    category: "grc",
    categoryLabel: "GRC Platforms",
    status: "available",
    description: "No-code GRC with flexible reporting",
  },

  {
    id: "github",
    name: "GitHub",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "Code hosting with Advanced Security and Dependabot",
    icon: <SiGithub className="h-6 w-6" />,
  },
  {
    id: "gitlab",
    name: "GitLab",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "DevSecOps with built-in SAST, DAST, and scanning",
    icon: <SiGitlab className="h-6 w-6" />,
  },
  {
    id: "jira",
    name: "Jira",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "Project management and issue tracking",
    icon: <SiJira className="h-6 w-6" />,
  },
  {
    id: "snyk",
    name: "Snyk",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "Security for code, dependencies, and containers",
    icon: <SiSnyk className="h-6 w-6" />,
  },
  {
    id: "sonarqube",
    name: "SonarQube",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "Code quality and security analysis",
    icon: <SiSonarqube className="h-6 w-6" />,
  },
  {
    id: "servicenow",
    name: "ServiceNow ITSM",
    category: "dev_tools",
    categoryLabel: "DevOps",
    status: "available",
    description: "IT service management for incidents and changes",
  },

  {
    id: "workday",
    name: "Workday",
    category: "hr",
    categoryLabel: "HR Systems",
    status: "available",
    description: "Enterprise HR and finance platform",
  },
  {
    id: "bamboohr",
    name: "BambooHR",
    category: "hr",
    categoryLabel: "HR Systems",
    status: "available",
    description: "HR software for small and medium businesses",
  },
  {
    id: "adp",
    name: "ADP",
    category: "hr",
    categoryLabel: "HR Systems",
    status: "available",
    description: "HR, payroll, and benefits administration",
  },
  {
    id: "rippling",
    name: "Rippling",
    category: "hr",
    categoryLabel: "HR Systems",
    status: "available",
    description: "Unified workforce platform for HR, IT, and Finance",
  },

  {
    id: "salesforce",
    name: "Salesforce",
    category: "crm",
    categoryLabel: "CRM",
    status: "available",
    description: "CRM with Shield security and audit trail",
    icon: <SiSalesforce className="h-6 w-6" />,
  },
  {
    id: "hubspot",
    name: "HubSpot",
    category: "crm",
    categoryLabel: "CRM",
    status: "available",
    description: "CRM and marketing with GDPR compliance",
    icon: <SiHubspot className="h-6 w-6" />,
  },

  {
    id: "slack",
    name: "Slack",
    category: "communication",
    categoryLabel: "Communication",
    status: "available",
    description: "Enterprise messaging for alerts and workflows",
    icon: <SiSlack className="h-6 w-6" />,
  },
  {
    id: "microsoft_teams",
    name: "Microsoft Teams",
    category: "communication",
    categoryLabel: "Communication",
    status: "available",
    description: "Collaboration with meeting compliance",
  },
  {
    id: "zoom",
    name: "Zoom",
    category: "communication",
    categoryLabel: "Communication",
    status: "available",
    description: "Video conferencing with recording management",
    icon: <SiZoom className="h-6 w-6" />,
  },

  {
    id: "varonis",
    name: "Varonis",
    category: "dlp",
    categoryLabel: "Data Discovery & DLP",
    status: "available",
    description: "Data security with classification and access analytics",
  },
  {
    id: "bigid",
    name: "BigID",
    category: "dlp",
    categoryLabel: "Data Discovery & DLP",
    status: "available",
    description: "AI-powered data intelligence for privacy",
  },
  {
    id: "nightfall",
    name: "Nightfall",
    category: "dlp",
    categoryLabel: "Data Discovery & DLP",
    status: "available",
    description: "Cloud-native DLP for SaaS and cloud",
  },
  {
    id: "microsoft_purview",
    name: "Microsoft Purview",
    category: "dlp",
    categoryLabel: "Data Discovery & DLP",
    status: "available",
    description: "Unified data governance and compliance",
  },

  {
    id: "kubernetes",
    name: "Kubernetes",
    category: "infrastructure",
    categoryLabel: "Infrastructure",
    status: "available",
    description: "Container orchestration with security policies",
    icon: <SiKubernetes className="h-6 w-6" />,
  },
  {
    id: "docker",
    name: "Docker",
    category: "infrastructure",
    categoryLabel: "Infrastructure",
    status: "available",
    description: "Container platform with image scanning",
    icon: <SiDocker className="h-6 w-6" />,
  },
  {
    id: "terraform",
    name: "Terraform",
    category: "infrastructure",
    categoryLabel: "Infrastructure",
    status: "available",
    description: "Infrastructure-as-code with drift detection",
    icon: <SiTerraform className="h-6 w-6" />,
  },

  {
    id: "mailchimp",
    name: "Mailchimp",
    category: "marketing",
    categoryLabel: "Marketing",
    status: "available",
    description: "Email marketing with consent management",
    icon: <SiMailchimp className="h-6 w-6" />,
  },
  {
    id: "hubspot_marketing",
    name: "HubSpot Marketing Hub",
    category: "marketing",
    categoryLabel: "Marketing",
    status: "available",
    description: "Marketing automation with consent tracking",
    icon: <SiHubspot className="h-6 w-6" />,
  },
  {
    id: "salesforce_marketing_cloud",
    name: "Salesforce Marketing Cloud",
    category: "marketing",
    categoryLabel: "Marketing",
    status: "available",
    description: "Enterprise marketing with consent orchestration",
    icon: <SiSalesforce className="h-6 w-6" />,
  },

  {
    id: "sharepoint",
    name: "SharePoint",
    category: "document_management",
    categoryLabel: "Document Management",
    status: "available",
    description: "Document management with classification and DLP",
  },
  {
    id: "box",
    name: "Box",
    category: "document_management",
    categoryLabel: "Document Management",
    status: "available",
    description: "Cloud content management with governance",
  },
  {
    id: "confluence",
    name: "Confluence",
    category: "document_management",
    categoryLabel: "Document Management",
    status: "available",
    description: "Team collaboration for policy documentation",
    icon: <SiConfluence className="h-6 w-6" />,
  },

  {
    id: "stripe",
    name: "Stripe",
    category: "financial",
    categoryLabel: "Financial",
    status: "available",
    description: "Payment processing with PCI compliance",
  },
  {
    id: "quickbooks",
    name: "QuickBooks",
    category: "financial",
    categoryLabel: "Financial",
    status: "beta",
    description: "Accounting software with financial data sync",
  },
  {
    id: "netsuite",
    name: "NetSuite",
    category: "financial",
    categoryLabel: "Financial",
    status: "beta",
    description: "ERP with financial compliance reporting",
  },
];

const categoryTabs = [
  { value: "all", label: "All Integrations" },
  { value: "identity", label: "Identity & Access" },
  { value: "cloud", label: "Cloud Platforms" },
  { value: "security", label: "Security Tools" },
  { value: "dev_tools", label: "DevOps" },
  { value: "hr", label: "HR Systems" },
  { value: "communication", label: "Communication" },
  { value: "financial", label: "Financial" },
];

function StatusBadge({ status }: { status: IntegrationStatus }) {
  switch (status) {
    case "available":
      return (
        <Badge
          variant="default"
          className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
        >
          Available
        </Badge>
      );
    case "beta":
      return (
        <Badge
          variant="secondary"
          className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
        >
          Beta
        </Badge>
      );
  }
}

function IntegrationCard({ integration }: { integration: Integration }) {
  return (
    <Card className="hover-elevate" data-testid={`card-integration-${integration.id}`}>
      {" "}
      <CardHeader className="pb-2">
        {" "}
        <div className="flex items-start justify-between gap-2">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-lg font-semibold">
              {" "}
              {integration.icon || integration.name.charAt(0)}
            </div>{" "}
            <div>
              {" "}
              <CardTitle
                className="text-base"
                data-testid={`text-integration-name-${integration.id}`}
              >
                {" "}
                {integration.name}
              </CardTitle>{" "}
              <Badge variant="outline" className="mt-1 text-xs">
                {" "}
                {integration.categoryLabel}
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
          <StatusBadge status={integration.status} />{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <CardDescription data-testid={`text-integration-description-${integration.id}`}>
          {" "}
          {integration.description}
        </CardDescription>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function IntegrationDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredIntegrations = useMemo(() => {
    let result = integrations;

    if (activeTab !== "all") {
      if (activeTab === "security") {
        result = result.filter(
          (i) =>
            i.category === "security" ||
            i.category === "endpoint" ||
            i.category === "network" ||
            i.category === "analytics",
        );
      } else {
        result = result.filter((i) => i.category === activeTab);
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          (i.name || "").toLowerCase().includes(query) ||
          (i.description || "").toLowerCase().includes(query) ||
          (i.categoryLabel || "").toLowerCase().includes(query),
      );
    }

    return result;
  }, [searchQuery, activeTab]);

  const stats = useMemo(() => {
    const available = integrations.filter((i) => i.status === "available").length;
    const categories = new Set(integrations.map((i) => i.category)).size;
    return { total: integrations.length, available, categories };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <div className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-16 sm:py-24">
        {" "}
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />{" "}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {" "}
          <div className="mb-6">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back"
              asChild
              aria-label="Go back"
            >
              <Link href="/">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
          <div className="text-center">
            {" "}
            <Badge variant="outline" className="mb-4" data-testid="badge-hero-subtitle">
              {" "}
              <Plug className="mr-2 h-3 w-3" /> Integration Directory
            </Badge>{" "}
            <h1
              className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              data-testid="text-hero-title"
            >
              {" "}
              54+ Pre-built Connectors
            </h1>{" "}
            <p
              className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
              data-testid="text-hero-description"
            >
              Connect your entire security and compliance
            </p>{" "}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
              {" "}
              <div
                className="flex items-center gap-2 rounded-lg bg-card px-4 py-3 shadow-sm"
                data-testid="stat-connectors"
              >
                {" "}
                <Plug className="h-5 w-5 text-primary" />{" "}
                <div className="text-left">
                  {" "}
                  <div className="text-2xl font-bold">{stats.total}+</div>{" "}
                  <div className="text-sm text-muted-foreground">Pre-built Connectors</div>{" "}
                </div>{" "}
              </div>{" "}
              <div
                className="flex items-center gap-2 rounded-lg bg-card px-4 py-3 shadow-sm"
                data-testid="stat-provisioning"
              >
                {" "}
                <Zap className="h-5 w-5 text-primary" />{" "}
                <div className="text-left">
                  {" "}
                  <div className="text-2xl font-bold">One-click</div>{" "}
                  <div className="text-sm text-muted-foreground">Provisioning</div>{" "}
                </div>{" "}
              </div>{" "}
              <div
                className="flex items-center gap-2 rounded-lg bg-card px-4 py-3 shadow-sm"
                data-testid="stat-categories"
              >
                {" "}
                <Grid3X3 className="h-5 w-5 text-primary" />{" "}
                <div className="text-left">
                  {" "}
                  <div className="text-2xl font-bold">{stats.categories}</div>{" "}
                  <div className="text-sm text-muted-foreground">Categories</div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {" "}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {" "}
          <div className="relative max-w-md flex-1">
            {" "}
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />{" "}
            <Input
              type="search"
              placeholder="Search integrations..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-integrations"
            />{" "}
          </div>{" "}
          <div className="text-sm text-muted-foreground" data-testid="text-results-count">
            {" "}
            Showing {filteredIntegrations.length} of {integrations.length} integrations
          </div>{" "}
        </div>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList
            className="flex flex-wrap h-auto gap-2 bg-transparent p-0"
            data-testid="tabs-categories"
          >
            {" "}
            {categoryTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-full border bg-background data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                data-testid={`tab-${tab.value}`}
              >
                {" "}
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>{" "}
          <TabsContent value={activeTab} className="mt-6">
            {" "}
            {filteredIntegrations.length > 0 ? (
              <div
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                data-testid="grid-integrations"
              >
                {" "}
                {filteredIntegrations.map((integration) => (
                  <IntegrationCard key={integration.id} integration={integration} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center" data-testid="empty-state">
                {" "}
                <Search className="mx-auto h-12 w-12 text-muted-foreground/50" />{" "}
                <h3 className="mt-4 text-lg font-semibold">No integrations found</h3>{" "}
                <p className="mt-2 text-muted-foreground">
                  Try adjusting your search or filter to
                </p>{" "}
              </div>
            )}
          </TabsContent>{" "}
        </Tabs>{" "}
        <div
          className="mt-16 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-background p-8 sm:p-12"
          data-testid="section-cta"
        >
          {" "}
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            {" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="text-cta-title">
                Don't see your integration?
              </h2>{" "}
              <p className="mt-2 text-muted-foreground" data-testid="text-cta-description">
                Request a new connector or let us
              </p>{" "}
            </div>{" "}
            <Button size="lg" data-testid="button-request-integration" asChild>
              <Link href="/request-demo">
                {" "}
                Request Integration
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mt-16 grid gap-8 sm:grid-cols-3" data-testid="section-features">
          {" "}
          <div className="text-center">
            {" "}
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              {" "}
              <Zap className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <h3 className="mt-4 font-semibold">One-Click Setup</h3>{" "}
            <p className="mt-2 text-sm text-muted-foreground">
              Connect integrations instantly with pre-configured templates
            </p>{" "}
          </div>{" "}
          <div className="text-center">
            {" "}
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              {" "}
              <CheckCircle2 className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <h3 className="mt-4 font-semibold">Automated Evidence</h3>{" "}
            <p className="mt-2 text-sm text-muted-foreground">
              Auto-collect compliance evidence from connected systems
            </p>{" "}
          </div>{" "}
          <div className="text-center">
            {" "}
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              {" "}
              <Shield className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <h3 className="mt-4 font-semibold">Secure by Design</h3>{" "}
            <p className="mt-2 text-sm text-muted-foreground">
              Enterprise-grade security with encrypted credentials
            </p>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
