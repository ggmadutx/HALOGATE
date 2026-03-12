import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Code,
  Settings,
  FileText,
  ExternalLink,
  Search,
  Lightbulb,
  Shield,
  Zap,
  Database,
  Key,
  Webhook,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  Link2,
  Bell,
  Activity,
  Layers,
} from "lucide-react";
import { Link } from "wouter";

interface DocSection {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href?: string;
  items?: { title: string; href: string }[];
}

const quickLinks: DocSection[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Quick start guides and platform overview",
    icon: Zap,
    items: [
      { title: "Platform Overview", href: "#overview" },
      { title: "Partner Onboarding Guide", href: "#onboarding" },
      { title: "First Client Submission", href: "#first-client" },
      { title: "Demo Environment Access", href: "#demo-access" },
    ],
  },
  {
    id: "product-guides",
    title: "Product Guides",
    description: "In-depth feature documentation",
    icon: BookOpen,
    items: [
      { title: "Compliance Dashboard", href: "#compliance" },
      { title: "DSAR Management", href: "#dsar" },
      { title: "Consent Orchestration", href: "#consent" },
      { title: "Crypto Shredding", href: "#shredding" },
      { title: "Audit Center", href: "#audit" },
    ],
  },
  {
    id: "security",
    title: "Security & Architecture",
    description: "Multi-tenant isolation and security controls",
    icon: Shield,
    items: [
      { title: "Tenant Isolation Architecture", href: "#isolation" },
      { title: "Key Management System", href: "#kms" },
      { title: "Data Encryption Standards", href: "#encryption" },
      { title: "SOC 2 Compliance", href: "#soc2" },
    ],
  },
  {
    id: "enterprise-integration",
    title: "Enterprise Integration",
    description: "54+ connectors, workflow automation, and controls library",
    icon: Link2,
    items: [
      { title: "Connector Catalog (54+)", href: "#connectors" },
      { title: "Workflow Automation Engine", href: "#workflow-automation" },
      { title: "Controls Library (1,390)", href: "#controls-library" },
      { title: "Custom Integration Setup", href: "#custom-integration" },
    ],
  },
  {
    id: "platform-events",
    title: "Platform Events & Notifications",
    description: "Event system, webhooks, and cross-portal communication",
    icon: Bell,
    items: [
      { title: "Event Bus Architecture", href: "#event-bus" },
      { title: "Webhook Configuration", href: "#webhook-config" },
      { title: "Notification Rules", href: "#notification-rules" },
      { title: "Cross-Portal Events", href: "#cross-portal" },
    ],
  },
  {
    id: "health-monitoring",
    title: "Health Monitoring",
    description: "Tenant health dashboards and operational metrics",
    icon: Activity,
    items: [
      { title: "Health Dashboard Overview", href: "#health-dashboard" },
      { title: "Operational Metrics", href: "#operational-metrics" },
      { title: "Alerting Configuration", href: "#alerting" },
      { title: "Performance Monitoring", href: "#performance" },
    ],
  },
];

const apiReference: DocSection[] = [
  {
    id: "api-overview",
    title: "API Overview",
    description: "Authentication, rate limits, and conventions",
    icon: Code,
    href: "/api-documentation",
  },
  {
    id: "api-endpoints",
    title: "API Endpoints",
    description: "Complete endpoint reference documentation",
    icon: Database,
    items: [
      { title: "Data Inventory API", href: "#data-inventory-api" },
      { title: "DSAR API", href: "#dsar-api" },
      { title: "Consent API", href: "#consent-api" },
      { title: "Audit Log API", href: "#audit-api" },
      { title: "Compliance Status API", href: "#compliance-api" },
    ],
  },
  {
    id: "authentication",
    title: "Authentication",
    description: "API keys and OAuth 2.0 setup",
    icon: Key,
    href: "/api-keys",
  },
  {
    id: "webhooks",
    title: "Webhooks",
    description: "Event notifications and callbacks",
    icon: Webhook,
    href: "/webhooks",
  },
];

const integrationGuides: DocSection[] = [
  {
    id: "sso-integration",
    title: "SSO Integration",
    description: "SAML 2.0 and OIDC configuration",
    icon: Users,
    items: [
      { title: "SAML Setup Guide", href: "#saml" },
      { title: "OIDC Configuration", href: "#oidc" },
      { title: "Azure AD Integration", href: "#azure-ad" },
      { title: "Okta Integration", href: "#okta" },
    ],
  },
  {
    id: "data-connectors",
    title: "Data Connectors",
    description: "Connect external data sources",
    icon: Database,
    items: [
      { title: "Database Connectors", href: "#db-connectors" },
      { title: "Cloud Storage Integration", href: "#cloud-storage" },
      { title: "SaaS Integrations", href: "#saas" },
      { title: "Custom Connectors", href: "#custom" },
    ],
  },
  {
    id: "automation",
    title: "Automation Setup",
    description: "Configure automated workflows",
    icon: Settings,
    items: [
      { title: "Workflow Automation", href: "#workflows" },
      { title: "Scheduled Tasks", href: "#scheduled" },
      { title: "Event Triggers", href: "#triggers" },
      { title: "Custom Automations", href: "#custom-auto" },
    ],
  },
];

const bestPractices = [
  {
    id: "bp-001",
    title: "Client Implementation Checklist",
    description: "Step-by-step guide for successful client deployments",
    readTime: "15 min",
    icon: CheckCircle2,
  },
  {
    id: "bp-002",
    title: "Security Configuration Best Practices",
    description: "Recommended security settings for enterprise clients",
    readTime: "10 min",
    icon: Shield,
  },
  {
    id: "bp-003",
    title: "Performance Optimization Guide",
    description: "Tips for optimizing platform performance at scale",
    readTime: "12 min",
    icon: Zap,
  },
  {
    id: "bp-004",
    title: "Compliance Workflow Design",
    description: "Building effective compliance automation workflows",
    readTime: "20 min",
    icon: Settings,
  },
  {
    id: "bp-005",
    title: "Enterprise Integration Patterns",
    description: "Best practices for configuring connectors and data flows",
    readTime: "18 min",
    icon: Link2,
  },
  {
    id: "bp-006",
    title: "Health Monitoring Setup Guide",
    description: "Configure alerts and dashboards for proactive client support",
    readTime: "12 min",
    icon: Activity,
  },
];

export default function PartnerDocs() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-docs-title">
            Product Documentation
          </h1>
          <p className="text-muted-foreground">
            Technical guides, API reference, and best practices
          </p>
        </div>
      </div>

      <div className="relative max-w-2xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search documentation..."
          className="pl-10 h-12 text-lg"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search-docs"
        />
      </div>

      <Tabs defaultValue="guides" className="space-y-4">
        <TabsList>
          <TabsTrigger value="guides" data-testid="tab-guides">
            <BookOpen className="h-4 w-4 mr-2" />
            Guides
          </TabsTrigger>
          <TabsTrigger value="api" data-testid="tab-api">
            <Code className="h-4 w-4 mr-2" />
            API Reference
          </TabsTrigger>
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            <Settings className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="best-practices" data-testid="tab-best-practices">
            <Lightbulb className="h-4 w-4 mr-2" />
            Best Practices
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guides" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickLinks.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <section.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{section.title}</CardTitle>
                      <CardDescription className="text-xs">{section.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {section.items?.map((item) => (
                      <li key={item.href}>
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-sm"
                          data-testid={`link-${item.href.replace("#", "")}`}
                        >
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                          {item.title}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card data-testid="card-api-quick-start">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                API Quick Start
              </CardTitle>
              <CardDescription>Get started with the Halogate API in minutes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 font-mono text-sm">
                <p className="text-muted-foreground mb-2"># Install the SDK</p>
                <p>npm install @halogate/sdk</p>
                <p className="text-muted-foreground mt-4 mb-2"># Initialize the client</p>
                <p>{`import { Halogate } from '@halogate/sdk';`}</p>
                <p>{`const client = new Halogate({ apiKey: 'your-api-key' });`}</p>
              </div>
              <div className="flex gap-2">
                <Button asChild data-testid="button-view-full-docs">
                  <Link href="/partners/docs">
                    View Full Documentation
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
                <Button asChild variant="outline" data-testid="button-sdk-examples">
                  <Link href="/partners/docs">
                    SDK Examples
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {apiReference.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <section.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{section.title}</CardTitle>
                      <CardDescription className="text-xs">{section.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {section.href ? (
                    <Button asChild variant="outline" className="w-full" data-testid={`button-${section.id}`}>
                      <Link href={section.href}>
                        Open Documentation
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  ) : (
                    <ul className="space-y-2">
                      {section.items?.map((item) => (
                        <li key={item.href}>
                          <Button
                            variant="ghost"
                            className="w-full justify-start text-sm"
                            data-testid={`link-${item.href.replace("#", "")}`}
                          >
                            <Code className="h-4 w-4 mr-2 text-muted-foreground" />
                            {item.title}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {integrationGuides.map((section) => (
              <Card key={section.id} data-testid={`card-${section.id}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <section.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{section.title}</CardTitle>
                      <CardDescription className="text-xs">{section.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {section.items?.map((item) => (
                      <li key={item.href}>
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-sm"
                          data-testid={`link-${item.href.replace("#", "")}`}
                        >
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                          {item.title}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card data-testid="card-integration-hub">
            <CardContent className="p-6">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Settings className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Integration Hub</h3>
                    <p className="text-sm text-muted-foreground">
                      Explore all available integrations and connectors
                    </p>
                  </div>
                </div>
                <Button asChild data-testid="button-explore-integrations">
                  <Link href="/partners/resources">
                    Explore Integrations
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="best-practices" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bestPractices.map((practice) => (
              <Card key={practice.id} className="hover-elevate" data-testid={`card-${practice.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <practice.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{practice.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {practice.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {practice.readTime}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toast({ title: practice.title, description: "Full article content is available in the Halogate Partner Knowledge Base. Email partners@halogate.io for access." })}
                          data-testid={`button-read-${practice.id}`}
                        >
                          Read Article
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Card data-testid="card-support">
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-amber-500/10">
                <Lightbulb className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <h3 className="font-semibold">Need Help?</h3>
                <p className="text-sm text-muted-foreground">
                  Contact partner support or submit a technical question
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline" data-testid="button-contact-support">
                <Link href="/partners/escalations">
                  Contact Support
                </Link>
              </Button>
              <Button
                asChild
                data-testid="button-ask-question"
              >
                <Link href="/partners/escalations">
                  Ask a Question
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
