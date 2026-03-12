import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Presentation,
  FolderOpen,
  ImageIcon,
  BarChart3,
  Calculator,
  Monitor,
  Shield,
  FileCheck,
  Mail,
  Share2,
  BookOpen,
  Video,
  Users,
  Award,
  Calendar,
  Megaphone,
  Download,
  ExternalLink,
  ArrowRight,
  Code,
  Wrench,
} from "lucide-react";
import { Link } from "wouter";

interface ResourceItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  fileType?: string;
  actionLabel: string;
  actionType: "download" | "link" | "request" | "apply";
  href?: string;
}

const marketingMaterials: ResourceItem[] = [
  {
    id: "product-overview",
    title: "Halogate Product Overview",
    description: "Comprehensive overview of Halogate's blockchain privacy compliance platform and capabilities",
    icon: FileText,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "sales-deck",
    title: "Partner Sales Deck",
    description: "Ready-to-use presentation deck for client meetings and sales pitches",
    icon: Presentation,
    fileType: "PPTX",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "case-studies",
    title: "Customer Case Studies",
    description: "Success stories and implementation examples from enterprise clients",
    icon: FolderOpen,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "brand-assets",
    title: "Logo & Brand Assets",
    description: "Official Halogate logos, icons, and brand guidelines for co-marketing",
    icon: ImageIcon,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "screenshots",
    title: "Product Screenshots",
    description: "High-resolution screenshots of key platform features and dashboards",
    icon: Monitor,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "competitive-guide",
    title: "Competitive Comparison Guide",
    description: "Detailed comparison of Halogate vs. alternative privacy solutions",
    icon: BarChart3,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
];

const salesTools: ResourceItem[] = [
  {
    id: "pricing-calculator",
    title: "Pricing Calculator",
    description: "Interactive ROI calculator to demonstrate value to prospective clients",
    icon: Calculator,
    actionLabel: "Open Calculator",
    actionType: "link",
    href: "/roi-calculator",
  },
  {
    id: "demo-access",
    title: "Demo Environment Access",
    description: "Request access to a fully functional demo environment for client presentations",
    icon: Monitor,
    actionLabel: "Request Access",
    actionType: "request",
  },
  {
    id: "objection-guide",
    title: "Objection Handling Guide",
    description: "Common objections and proven responses for sales conversations",
    icon: Shield,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "technical-requirements",
    title: "Technical Requirements Doc",
    description: "System requirements, integration specifications, and deployment options",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "sales-battlecard",
    title: "Sales Battlecard",
    description: "Quick reference guide with key differentiators and competitive positioning",
    icon: BarChart3,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "enterprise-integration-sheet",
    title: "Enterprise Integration Datasheet",
    description: "Overview of 54+ connectors, workflow automation, and controls library features",
    icon: FileText,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
];

const technicalDocs: ResourceItem[] = [
  {
    id: "api-documentation",
    title: "API Documentation",
    description: "Complete API reference with endpoints, authentication, and code examples",
    icon: FileText,
    actionLabel: "View Docs",
    actionType: "link",
    href: "/api-documentation",
  },
  {
    id: "integration-guide",
    title: "Integration Implementation Guide",
    description: "Step-by-step guide for implementing Halogate with client systems",
    icon: BookOpen,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "connector-catalog",
    title: "Connector Catalog",
    description: "Complete list of 54+ enterprise connectors with configuration details",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "event-system-guide",
    title: "Event System Architecture Guide",
    description: "Technical documentation for platform events and notification webhooks",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "health-monitoring-setup",
    title: "Health Monitoring Setup Guide",
    description: "Configure tenant health dashboards, alerts, and operational metrics",
    icon: Monitor,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "controls-library-reference",
    title: "Controls Library Reference",
    description: "Complete reference of 1,390 privacy controls with implementation guidance",
    icon: Shield,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
];

const implementationGuides: ResourceItem[] = [
  {
    id: "quickstart-guide",
    title: "Partner Quickstart Guide",
    description: "Get clients up and running with Halogate in under 30 minutes",
    icon: BookOpen,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "deployment-playbook",
    title: "Deployment Playbook",
    description: "Enterprise deployment patterns, scaling strategies, and best practices",
    icon: FileCheck,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "day2-operations-guide",
    title: "Day 2 Operations Guide",
    description: "Ongoing operations, maintenance procedures, and client success strategies",
    icon: FileText,
    fileType: "PDF",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "migration-toolkit",
    title: "Migration Toolkit",
    description: "Tools and checklists for migrating clients from legacy privacy solutions",
    icon: FolderOpen,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
];

const campaignTemplates: ResourceItem[] = [
  {
    id: "email-templates",
    title: "Email Templates",
    description: "Pre-written email sequences for prospect outreach and nurturing campaigns",
    icon: Mail,
    fileType: "DOCX",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "social-media",
    title: "Social Media Posts",
    description: "Ready-to-publish LinkedIn and Twitter content with images",
    icon: Share2,
    fileType: "ZIP",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "blog-templates",
    title: "Blog Content Templates",
    description: "SEO-optimized blog post templates on privacy compliance topics",
    icon: BookOpen,
    fileType: "DOCX",
    actionLabel: "Download",
    actionType: "download",
  },
  {
    id: "webinar-deck",
    title: "Webinar Presentation Deck",
    description: "Complete slide deck for hosting privacy compliance webinars",
    icon: Video,
    fileType: "PPTX",
    actionLabel: "Download",
    actionType: "download",
  },
];

const coMarketingPrograms: ResourceItem[] = [
  {
    id: "joint-webinar",
    title: "Joint Webinar Program",
    description: "Co-host educational webinars with Halogate marketing support and promotion",
    icon: Users,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "case-study-dev",
    title: "Case Study Development",
    description: "Collaborate on customer success stories featuring your clients",
    icon: Award,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "event-sponsorship",
    title: "Event Sponsorship",
    description: "Joint booth presence and sponsorship at industry conferences",
    icon: Calendar,
    actionLabel: "Apply",
    actionType: "apply",
  },
  {
    id: "content-syndication",
    title: "Content Syndication",
    description: "Cross-promote content across Halogate and partner channels",
    icon: Megaphone,
    actionLabel: "Apply",
    actionType: "apply",
  },
];

function ResourceCard({ item }: { item: ResourceItem }) {
  const Icon = item.icon;
  const { toast } = useToast();

  const renderAction = () => {
    if (item.actionType === "link" && item.href) {
      return (
        <Button asChild size="sm" data-testid={`button-${item.id}`}>
          <Link href={item.href}>
            {item.actionLabel}
            <ExternalLink className="ml-1 h-3 w-3" />
          </Link>
        </Button>
      );
    }

    if (item.actionType === "download") {
      return (
        <Button
          size="sm"
          onClick={() => toast({ title: `Requesting: ${item.title}`, description: "Email resources@halogate.io or ask your account manager to receive this asset." })}
          data-testid={`button-download-${item.id}`}
        >
          <Download className="mr-1 h-3 w-3" />
          {item.actionLabel}
        </Button>
      );
    }

    if (item.actionType === "request") {
      return (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => toast({ title: `Demo Access Request`, description: "Contact your Halogate account manager at partners@halogate.io to arrange a demo environment." })}
          data-testid={`button-request-${item.id}`}
        >
          {item.actionLabel}
          <ArrowRight className="ml-1 h-3 w-3" />
        </Button>
      );
    }

    if (item.actionType === "apply") {
      return (
        <Button
          size="sm"
          onClick={() => toast({ title: `Co-Marketing Application`, description: `Email partners@halogate.io with subject "${item.title}" to start the application process.` })}
          data-testid={`button-apply-${item.id}`}
        >
          {item.actionLabel}
          <ArrowRight className="ml-1 h-3 w-3" />
        </Button>
      );
    }

    return null;
  };

  return (
    <Card data-testid={`card-resource-${item.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="space-y-1">
                <h3 className="font-medium leading-tight" data-testid={`text-title-${item.id}`}>
                  {item.title}
                </h3>
                {item.fileType && (
                  <Badge variant="secondary" className="text-xs" data-testid={`badge-filetype-${item.id}`}>
                    {item.fileType}
                  </Badge>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground" data-testid={`text-description-${item.id}`}>
              {item.description}
            </p>
            <div className="pt-1">{renderAction()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ResourceSection({
  title,
  description,
  items,
  icon: SectionIcon,
  testId,
}: {
  title: string;
  description: string;
  items: ResourceItem[];
  icon: React.ElementType;
  testId: string;
}) {
  return (
    <section className="space-y-4" data-testid={testId}>
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <SectionIcon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <ResourceCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

export default function PartnerResources() {
  return (
    <div className="space-y-8">
      <div data-testid="section-header">
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
          Partner Resources
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Marketing materials, sales tools, and resources to help you succeed
        </p>
      </div>

      <ResourceSection
        title="Marketing Materials"
        description="Downloadable resources for marketing and sales activities"
        items={marketingMaterials}
        icon={FolderOpen}
        testId="section-marketing-materials"
      />

      <ResourceSection
        title="Sales Tools"
        description="Tools and resources to support your sales process"
        items={salesTools}
        icon={BarChart3}
        testId="section-sales-tools"
      />

      <ResourceSection
        title="Technical Documentation"
        description="API guides, integration docs, and technical references"
        items={technicalDocs}
        icon={Code}
        testId="section-technical-docs"
      />

      <ResourceSection
        title="Implementation Guides"
        description="Step-by-step guides for client deployments and migrations"
        items={implementationGuides}
        icon={Wrench}
        testId="section-implementation-guides"
      />

      <ResourceSection
        title="Campaign Templates"
        description="Ready-to-use templates for marketing campaigns"
        items={campaignTemplates}
        icon={Mail}
        testId="section-campaign-templates"
      />

      <ResourceSection
        title="Co-Marketing Programs"
        description="Partnership opportunities to amplify your reach"
        items={coMarketingPrograms}
        icon={Users}
        testId="section-co-marketing"
      />
    </div>
  );
}
