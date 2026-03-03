import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Newspaper, 
  ExternalLink, 
  Calendar, 
  ChevronRight,
  AlertTriangle,
  AlertCircle,
  Info,
  Filter
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

export interface RegulatoryNewsItem {
  id: string;
  title: string;
  summary: string;
  regulation: string;
  impactLevel: "low" | "medium" | "high" | "critical";
  publishedDate: string;
  effectiveDate?: string;
  sourceUrl?: string;
  sourceName?: string;
  region?: string;
  tags?: string[];
}

const regulationLabels: Record<string, string> = {
  gdpr: "GDPR",
  ccpa: "CCPA/CPRA",
  lgpd: "LGPD",
  dora: "DORA",
  mica: "MiCA",
  hipaa: "HIPAA",
  pci_dss: "PCI DSS",
  soc2: "SOC 2",
  nist: "NIST",
  iso_27001: "ISO 27001",
  state_privacy: "State Privacy",
  ai_act: "EU AI Act",
  all: "All Regulations",
};

const impactLevelConfig: Record<string, { label: string; className: string; icon: typeof AlertTriangle }> = {
  low: {
    label: "Low Impact",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    icon: Info,
  },
  medium: {
    label: "Medium Impact",
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    icon: AlertCircle,
  },
  high: {
    label: "High Impact",
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    icon: AlertTriangle,
  },
  critical: {
    label: "Critical",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    icon: AlertTriangle,
  },
};

const seedNewsData: RegulatoryNewsItem[] = [
  {
    id: "1",
    title: "GDPR AI Guidelines Update: New Requirements for Automated Decision-Making",
    summary: "The European Data Protection Board has released updated guidelines on AI and automated decision-making under GDPR Article 22, introducing stricter transparency and consent requirements for organizations using AI systems that affect individuals.",
    regulation: "gdpr",
    impactLevel: "high",
    publishedDate: "2025-12-20",
    effectiveDate: "2026-03-01",
    sourceUrl: "https://edpb.europa.eu",
    sourceName: "EDPB",
    region: "EU",
    tags: ["AI", "Automated Decisions", "Transparency"],
  },
  {
    id: "2",
    title: "California CPRA Enforcement Actions: First Wave of Penalties Announced",
    summary: "The California Privacy Protection Agency (CPPA) has announced its first enforcement actions under CPRA, issuing penalties to three organizations for data minimization violations and inadequate opt-out mechanisms.",
    regulation: "ccpa",
    impactLevel: "critical",
    publishedDate: "2025-12-18",
    sourceUrl: "https://cppa.ca.gov",
    sourceName: "CPPA",
    region: "US-CA",
    tags: ["Enforcement", "Penalties", "CPRA"],
  },
  {
    id: "3",
    title: "Texas Data Privacy Act Takes Effect January 2026",
    summary: "Texas joins the growing list of US states with comprehensive privacy legislation. The Texas Data Privacy and Security Act establishes consumer rights and business obligations similar to other state laws but with unique provisions for data processing assessments.",
    regulation: "state_privacy",
    impactLevel: "medium",
    publishedDate: "2025-12-15",
    effectiveDate: "2026-01-01",
    sourceUrl: "https://capitol.texas.gov",
    sourceName: "Texas Legislature",
    region: "US-TX",
    tags: ["State Law", "Consumer Rights"],
  },
  {
    id: "4",
    title: "MiCA Stablecoin Requirements: Final Technical Standards Published",
    summary: "The European Banking Authority has published final regulatory technical standards for stablecoin issuers under MiCA, detailing reserve requirements, redemption procedures, and liquidity management obligations.",
    regulation: "mica",
    impactLevel: "high",
    publishedDate: "2025-12-12",
    effectiveDate: "2026-06-30",
    sourceUrl: "https://eba.europa.eu",
    sourceName: "EBA",
    region: "EU",
    tags: ["Stablecoins", "Crypto", "Technical Standards"],
  },
  {
    id: "5",
    title: "DORA Compliance Deadline Approaching: ICT Risk Management Framework Updates",
    summary: "Financial entities have until January 17, 2025 to comply with the Digital Operational Resilience Act. The latest guidance clarifies third-party ICT service provider requirements and incident reporting obligations.",
    regulation: "dora",
    impactLevel: "critical",
    publishedDate: "2025-12-10",
    effectiveDate: "2025-01-17",
    sourceUrl: "https://ec.europa.eu",
    sourceName: "European Commission",
    region: "EU",
    tags: ["Financial Services", "ICT Risk", "Resilience"],
  },
  {
    id: "6",
    title: "EU AI Act: High-Risk AI Systems Classification Updated",
    summary: "The European Commission has updated the classification criteria for high-risk AI systems, expanding the scope to include certain blockchain-based automated systems that impact individual rights.",
    regulation: "ai_act",
    impactLevel: "high",
    publishedDate: "2025-12-08",
    effectiveDate: "2026-08-01",
    sourceUrl: "https://digital-strategy.ec.europa.eu",
    sourceName: "European Commission",
    region: "EU",
    tags: ["AI Regulation", "High-Risk Systems", "Blockchain"],
  },
  {
    id: "7",
    title: "HIPAA Security Rule Modernization Proposed",
    summary: "HHS has proposed significant updates to the HIPAA Security Rule, including new requirements for multi-factor authentication, encryption standards, and incident response procedures for healthcare organizations.",
    regulation: "hipaa",
    impactLevel: "medium",
    publishedDate: "2025-12-05",
    sourceUrl: "https://hhs.gov",
    sourceName: "HHS",
    region: "US",
    tags: ["Healthcare", "Security", "Proposed Rule"],
  },
  {
    id: "8",
    title: "Brazil LGPD: New Data Transfer Adequacy Mechanisms Released",
    summary: "The Brazilian National Data Protection Authority (ANPD) has approved new standard contractual clauses for international data transfers, providing organizations with clearer pathways for cross-border data flows.",
    regulation: "lgpd",
    impactLevel: "medium",
    publishedDate: "2025-12-03",
    effectiveDate: "2026-02-01",
    sourceUrl: "https://gov.br/anpd",
    sourceName: "ANPD",
    region: "BR",
    tags: ["Data Transfers", "SCCs", "International"],
  },
  {
    id: "9",
    title: "SOC 2 Trust Services Criteria: 2025 Updates Published",
    summary: "The AICPA has released updates to the Trust Services Criteria used for SOC 2 examinations, incorporating new points of focus for AI governance, privacy engineering, and supply chain security.",
    regulation: "soc2",
    impactLevel: "low",
    publishedDate: "2025-12-01",
    sourceUrl: "https://aicpa.org",
    sourceName: "AICPA",
    region: "Global",
    tags: ["Audit", "Trust Services", "Framework Update"],
  },
  {
    id: "10",
    title: "New Hampshire Privacy Act Signed Into Law",
    summary: "New Hampshire becomes the latest state to enact comprehensive privacy legislation, with requirements effective July 2026. The law includes unique provisions for biometric data and requires data protection impact assessments.",
    regulation: "state_privacy",
    impactLevel: "low",
    publishedDate: "2025-11-28",
    effectiveDate: "2026-07-01",
    sourceUrl: "https://gencourt.state.nh.us",
    sourceName: "NH Legislature",
    region: "US-NH",
    tags: ["State Law", "Biometric Data", "DPIA"],
  },
];

interface RegulatoryNewsFeedProps {
  maxItems?: number;
  showFilters?: boolean;
  showViewAll?: boolean;
  compact?: boolean;
  className?: string;
}

export function RegulatoryNewsFeed({ 
  maxItems, 
  showFilters = true, 
  showViewAll = true,
  compact = false,
  className = ""
}: RegulatoryNewsFeedProps) {
  const [regulationFilter, setRegulationFilter] = useState<string>("all");

  const filteredNews = regulationFilter === "all" 
    ? seedNewsData 
    : seedNewsData.filter(item => item.regulation === regulationFilter);

  const displayNews = maxItems ? filteredNews.slice(0, maxItems) : filteredNews;

  return (
    <Card className={className} data-testid="regulatory-news-feed">
      <CardHeader className={compact ? "pb-2" : "pb-4"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-muted-foreground" />
            <CardTitle className={compact ? "text-lg" : "text-xl"} data-testid="text-news-title">
              Regulatory Updates
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {filteredNews.length} updates
            </Badge>
          </div>
          {showFilters && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={regulationFilter} onValueChange={setRegulationFilter}>
                <SelectTrigger className="w-40" data-testid="select-news-filter">
                  <SelectValue placeholder="All regulations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regulations</SelectItem>
                  <SelectItem value="gdpr">GDPR</SelectItem>
                  <SelectItem value="ccpa">CCPA/CPRA</SelectItem>
                  <SelectItem value="state_privacy">State Privacy</SelectItem>
                  <SelectItem value="mica">MiCA</SelectItem>
                  <SelectItem value="dora">DORA</SelectItem>
                  <SelectItem value="ai_act">EU AI Act</SelectItem>
                  <SelectItem value="hipaa">HIPAA</SelectItem>
                  <SelectItem value="lgpd">LGPD</SelectItem>
                  <SelectItem value="soc2">SOC 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <CardDescription>
          Stay informed on the latest privacy and compliance regulatory changes
        </CardDescription>
      </CardHeader>
      <CardContent>
        {displayNews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Newspaper className="h-10 w-10 mb-3 opacity-40" />
            <p className="text-sm font-medium">No regulatory updates</p>
            <p className="text-xs mt-1">No updates match your current filter</p>
          </div>
        ) : (
          <ScrollArea className={compact ? "h-80" : "h-auto max-h-[600px]"}>
            <div className="space-y-4 pr-4">
              {displayNews.map((item) => {
                const impactConfig = impactLevelConfig[item.impactLevel] || impactLevelConfig.low;
                const ImpactIcon = impactConfig.icon;
                
                return (
                  <article
                    key={item.id}
                    className="group rounded-md border p-4 transition-colors hover-elevate"
                    data-testid={`news-item-${item.id}`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {regulationLabels[item.regulation] || item.regulation.toUpperCase()}
                        </Badge>
                        <Badge className={`text-xs ${impactConfig.className}`}>
                          <ImpactIcon className="h-3 w-3 mr-1" />
                          {impactConfig.label}
                        </Badge>
                        {item.region && (
                          <Badge variant="secondary" className="text-xs">
                            {item.region}
                          </Badge>
                        )}
                      </div>
                      
                      <h3 className="font-semibold leading-tight text-foreground" data-testid={`text-news-title-${item.id}`}>
                        {item.title}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {item.summary}
                      </p>
                      
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDistanceToNow(new Date(item.publishedDate), { addSuffix: true })}
                          </span>
                          {item.effectiveDate && (
                            <span className="flex items-center gap-1">
                              Effective: {format(new Date(item.effectiveDate), "MMM d, yyyy")}
                            </span>
                          )}
                          {item.sourceName && (
                            <span>Source: {item.sourceName}</span>
                          )}
                        </div>
                        
                        {item.sourceUrl && (
                          <Button
                            size="sm"
                            variant="ghost"
                            asChild
                            data-testid={`link-source-${item.id}`}
                          >
                            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                              Read More
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          </Button>
                        )}
                      </div>
                      
                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {item.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs px-2 py-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </ScrollArea>
        )}
        
        {showViewAll && maxItems && filteredNews.length > maxItems && (
          <div className="mt-4 pt-4 border-t">
            <Button variant="ghost" className="w-full" asChild>
              <Link href="/regulatory-news" data-testid="link-view-all-news">
                View all {filteredNews.length} regulatory updates
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { seedNewsData };
