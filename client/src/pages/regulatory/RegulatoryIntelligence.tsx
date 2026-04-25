import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import {
  Globe,
  AlertTriangle,
  AlertCircle,
  Info,
  Calendar,
  ChevronDown,
  ChevronRight,
  Bell,
  Check,
  ExternalLink,
  Building2,
  Shield,
  FileText,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
  AlertOctagon,
  Filter,
  Zap,
  Radio,
  Inbox,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { Link } from "wouter";
import { format, formatDistanceToNow } from "date-fns";
import { VaultQuerySection } from "@/components/regulatory/VaultQuerySection";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

// ── Types for the curated regulatory change feed ──────────────────────────────

interface RegulatoryChange {
  id: string;
  title: string;
  summary: string;
  jurisdiction: string[];
  frameworks: string[];
  impactLevel: "critical" | "high" | "medium" | "low";
  status: "upcoming" | "in_force" | "consultation" | "draft";
  effectiveDate: string;
  publicationDate: string;
  sourceUrl?: string;
  affectedControlAreas: string[];
  actionRequired: string;
}

interface ChangeSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  upcoming90Days: number;
  total: number;
  latestChange: RegulatoryChange | null;
}

const changeSeverityColors: Record<string, string> = {
  critical:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800",
  medium:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800",
};

const statusColors: Record<string, string> = {
  in_force: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  upcoming: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  consultation: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  draft: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

// Types for the viewer
interface RegulatoryViewerData {
  id: string | number;
  title: string;
  summary: string;
  sourceUrl?: string;
  effectiveDate?: string | null;
  regulation?: string;
  actionRequired?: string;
}

// Types for regulation analyses from the backend
interface RegulationAnalysis {
  id: string;
  sourceId: string;
  regulatorySource: string;
  rawText: string;
  obligationSummary: string;
  impactLevel: string;
  pillar: string | null;
  detectedLanguage: string | null;
  wasTranslated: boolean | null;
  status: string | null;
  createdAt: string;
}

const pillarLabels: Record<string, { label: string; color: string }> = {
  isolation: {
    label: "Data Isolation",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  },
  erasure: {
    label: "Right to Erasure",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  },
  transparency: {
    label: "Transparency",
    color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  },
  sovereignty: {
    label: "Data Sovereignty",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  },
};

function RegulatoryViewerSheet({
  open,
  onOpenChange,
  data,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: RegulatoryViewerData | null;
}) {
  // Fetch regulation analyses from the backend when the sheet is open
  const {
    data: analyses,
    isLoading: analysesLoading,
    isError: isErrorAnalyses,
  } = useQuery<RegulationAnalysis[]>({
    queryKey: ["/api/regulation-analyses"],
    enabled: open && !!data,
  });

  // Find the best matching analysis for this regulatory item
  const matchedAnalysis = useMemo(() => {
    if (!analyses || !data?.regulation) return null;
    const regulationLower = data.regulation.toLowerCase();
    // Try exact source match first, then partial match
    return (
      analyses.find((a) => a.regulatorySource.toLowerCase() === regulationLower) ||
      analyses.find(
        (a) =>
          a.regulatorySource.toLowerCase().includes(regulationLower) ||
          regulationLower.includes(a.regulatorySource.toLowerCase()),
      ) ||
      (analyses.length > 0 ? analyses[0] : null)
    );
  }, [analyses, data?.regulation]);

  if (!data) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Regulatory Deep Dive
            </span>
          </div>
          <SheetTitle className="text-2xl leading-tight">{data.title}</SheetTitle>
          <SheetDescription className="text-base text-foreground/80 mt-2">
            {data.summary}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {data.regulation && (
              <div className="p-4 rounded-lg bg-muted/50 border">
                <p className="text-xs text-muted-foreground mb-1">Applicable Framework</p>
                <Badge variant="outline" className="font-medium">
                  {data.regulation}
                </Badge>
              </div>
            )}
            {data.effectiveDate && (
              <div className="p-4 rounded-lg bg-muted/50 border">
                <p className="text-xs text-muted-foreground mb-1">Effective Date</p>
                <div className="flex items-center gap-2 font-medium text-sm">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(data.effectiveDate), "MMM d, yyyy")}
                </div>
              </div>
            )}
          </div>

          {data.actionRequired && (
            <div className="p-4 rounded-lg border-l-4 border-l-orange-500 bg-orange-500/5">
              <h4 className="flex items-center gap-2 font-medium text-orange-700 dark:text-orange-400 mb-2">
                <AlertTriangle className="h-4 w-4" />
                Action Required
              </h4>
              <p className="text-sm text-foreground/90 leading-relaxed">{data.actionRequired}</p>
            </div>
          )}

          {/* RAG Context Section — Backend-Connected */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Ingested Regulatory Text
              </h4>
              <Badge variant="secondary" className="text-[10px]">
                RAG CONTEXT
              </Badge>
            </div>

            {analysesLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
                <Skeleton className="h-20 w-full mt-2" />
              </div>
            ) : matchedAnalysis ? (
              <div className="space-y-4" data-testid="rag-context-live">
                {/* Obligation Summary */}
                <div className="p-4 rounded-lg border bg-primary/5">
                  <p className="text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">
                    AI Obligation Summary
                  </p>
                  <p className="text-sm leading-relaxed text-foreground">
                    {matchedAnalysis.obligationSummary}
                  </p>
                </div>

                {/* Pillar + Impact Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  {matchedAnalysis.pillar && pillarLabels[matchedAnalysis.pillar] && (
                    <Badge className={`text-xs ${pillarLabels[matchedAnalysis.pillar].color}`}>
                      <Shield className="h-3 w-3 mr-1" />
                      {pillarLabels[matchedAnalysis.pillar].label}
                    </Badge>
                  )}
                  <Badge
                    className={`text-xs ${
                      matchedAnalysis.impactLevel === "critical"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        : matchedAnalysis.impactLevel === "high"
                          ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
                          : matchedAnalysis.impactLevel === "medium"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                            : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    }`}
                  >
                    {matchedAnalysis.impactLevel.charAt(0).toUpperCase() +
                      matchedAnalysis.impactLevel.slice(1)}{" "}
                    Impact
                  </Badge>
                  {matchedAnalysis.wasTranslated && matchedAnalysis.detectedLanguage && (
                    <Badge variant="outline" className="text-xs">
                      <Globe className="h-3 w-3 mr-1" />
                      Translated from {matchedAnalysis.detectedLanguage}
                    </Badge>
                  )}
                </div>

                {/* Raw Text Excerpt */}
                <div className="p-4 rounded-md bg-muted/30 border border-border/50 text-sm leading-relaxed text-muted-foreground relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary/40" />
                  <p className="pl-3">
                    {matchedAnalysis.rawText.length > 800
                      ? matchedAnalysis.rawText.substring(0, 800) + "…"
                      : matchedAnalysis.rawText}
                  </p>
                </div>

                <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  Ingested{" "}
                  {formatDistanceToNow(new Date(matchedAnalysis.createdAt), { addSuffix: true })} ·
                  Source: {matchedAnalysis.regulatorySource}
                </p>
              </div>
            ) : (
              <div
                className="p-4 rounded-md bg-muted/30 border border-border/50 text-sm leading-relaxed text-muted-foreground relative overflow-hidden"
                data-testid="rag-context-empty"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-muted-foreground/20" />
                <p className="pl-3">
                  No ingested regulatory text available for{" "}
                  <strong>{data.regulation || "this regulation"}</strong>. Use the{" "}
                  <strong>Regulatory Intelligence Engine</strong> to analyze and ingest regulatory
                  text via URL, PDF upload, or direct paste. Once ingested, HALOGATE will
                  auto-correlate extracted clauses with your active control framework to generate
                  gap analyses and compliance tasks.
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 flex gap-3">
            {data.sourceUrl && (
              <Button asChild className="flex-1">
                <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Original Filing
                </a>
              </Button>
            )}
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Close Viewer
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function RegulatoryChangeFeed({
  onViewDetails,
}: {
  onViewDetails: (data: RegulatoryViewerData) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: isErrorSummary,
  } = useQuery<ChangeSummary>({
    queryKey: ["/api/compliance/regulatory-changes/summary"],
  });

  const {
    data: changesData,
    isLoading: changesLoading,
    isError: isErrorChanges,
  } = useQuery<{ changes: RegulatoryChange[]; total: number }>({
    queryKey: ["/api/compliance/regulatory-changes"],
  });

  const changes = changesData?.changes ?? [];

  return (
    <Card data-testid="card-regulatory-change-feed">
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-center justify-between flex-wrap gap-2">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <BookOpen className="h-5 w-5" /> Curated Regulatory Change Feed
            </CardTitle>{" "}
            <CardDescription>Changes filtered to your jurisdiction</CardDescription>{" "}
          </div>{" "}
          {summary && (
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              {summary.upcoming90Days > 0 && (
                <Badge
                  variant="outline"
                  className="text-blue-700 border-blue-300 dark:text-blue-300"
                >
                  {" "}
                  {summary.upcoming90Days} due in 90 days
                </Badge>
              )}
              {summary.critical > 0 && (
                <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200">
                  {" "}
                  {summary.critical} critical
                </Badge>
              )}
            </div>
          )}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-3">
        {" "}
        {summaryLoading || changesLoading ? (
          <div className="space-y-3">
            {" "}
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : changes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {" "}
            <Globe className="h-10 w-10 mx-auto mb-3 opacity-40" />{" "}
            <p>No regulatory changes matched your profile.</p>{" "}
          </div>
        ) : (
          changes.map((change) => (
            <Collapsible
              key={change.id}
              open={expandedId === change.id}
              onOpenChange={(open) => setExpandedId(open ? change.id : null)}
            >
              {" "}
              <CollapsibleTrigger asChild>
                <div
                  className={`flex items-start justify-between gap-3 p-4 rounded-lg border cursor-pointer hover:bg-muted/40 transition-colors ${changeSeverityColors[change.impactLevel]}`}
                  data-testid={`change-row-${change.id}`}
                >
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {" "}
                      <span className="font-medium text-sm">{change.title}</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2 flex-wrap text-xs opacity-80">
                      {" "}
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[change.status]}`}
                      >
                        {" "}
                        {(change.status || "unknown").replace("_", " ")}
                      </span>{" "}
                      <span className="flex items-center gap-1">
                        {" "}
                        <Calendar className="h-3 w-3" />{" "}
                        {format(new Date(change.effectiveDate), "d MMM yyyy")}
                      </span>{" "}
                      {change.jurisdiction.map((j) => (
                        <Badge key={j} variant="outline" className="text-xs px-1.5 py-0">
                          {j}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  {expandedId === change.id ? (
                    <ChevronDown className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                </div>
              </CollapsibleTrigger>{" "}
              <CollapsibleContent>
                {" "}
                <div className="mt-1 p-4 rounded-lg bg-muted/30 border space-y-3 text-sm">
                  {" "}
                  <p className="text-muted-foreground">{change.summary}</p>{" "}
                  <div>
                    {" "}
                    <p className="font-medium mb-1">Action Required</p>{" "}
                    <p className="text-muted-foreground">{change.actionRequired}</p>{" "}
                  </div>{" "}
                  <div className="flex flex-wrap gap-1">
                    {" "}
                    {change.affectedControlAreas.map((area) => (
                      <Badge key={area} variant="outline" className="text-xs">
                        {" "}
                        {area.replace(/_/g, " ")}
                      </Badge>
                    ))}
                  </div>{" "}
                  <div className="flex items-center gap-3 pt-2">
                    {" "}
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-xs"
                      onClick={() =>
                        onViewDetails({
                          id: change.id,
                          title: change.title,
                          summary: change.summary,
                          effectiveDate: change.effectiveDate,
                          sourceUrl: change.sourceUrl,
                          actionRequired: change.actionRequired,
                          regulation: change.frameworks.join(", "),
                        })
                      }
                      data-testid={`button-view-deep-${change.id}`}
                    >
                      <BookOpen className="h-3 w-3 mr-2" /> Deep Dive
                    </Button>{" "}
                    {change.sourceUrl && (
                      <a
                        href={change.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {" "}
                        <ExternalLink className="h-3 w-3" /> External
                      </a>
                    )}
                  </div>{" "}
                </div>{" "}
              </CollapsibleContent>{" "}
            </Collapsible>
          ))
        )}
      </CardContent>{" "}
    </Card>
  );
}

interface CircuitBreakerStatus {
  state: "closed" | "open" | "half-open";
  failures: number;
  successes: number;
  lastFailure: string | null;
  lastSuccess: string | null;
}

interface MonitoringStatus {
  isMonitoring: boolean;
  isRunning: boolean;
  lastFetchTime: string | null;
  intervalHours: number;
  sourcesCount: number;
  sources: { id: string; name: string; region: string }[];
  circuitBreakers: {
    rssFetch: CircuitBreakerStatus | null;
    aiAnalysis: CircuitBreakerStatus | null;
  };
  recentHistory?: {
    success: boolean;
    itemsFetched: number;
    itemsAnalyzed: number;
    itemsSaved: number;
    errors: string[];
    duration: number;
  }[];
}

interface RegulatoryAlert {
  id: number;
  regulation: string;
  title: string;
  summary: string;
  impactLevel: "low" | "medium" | "high" | "critical";
  effectiveDate: string | null;
  sourceUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

const severityColors: Record<string, string> = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const regulationLabels: Record<string, string> = {
  gdpr: "GDPR",
  ccpa: "CCPA",
  soc2: "SOC 2",
  mica: "MiCA",
  dora: "DORA",
  privacy: "Privacy",
  data_protection: "Data Protection",
  security: "Security",
  financial: "Financial",
  healthcare: "Healthcare",
  ai_governance: "AI Governance",
  blockchain: "Blockchain",
  lgpd: "LGPD",
  pipl: "PIPL",
  hipaa: "HIPAA",
  pci_dss: "PCI DSS",
  iso_27001: "ISO 27001",
  iso_27701: "ISO 27701",
  nist_csf: "NIST CSF",
  human_rights: "Human Rights",
};

export default function RegulatoryIntelligence() {
  const { toast } = useToast();
  const [expandedAlerts, setExpandedAlerts] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [regulationFilter, setRegulationFilter] = useState<string>("all");
  const [impactFilter, setImpactFilter] = useState<string>("all");
  const [viewerData, setViewerData] = useState<RegulatoryViewerData | null>(null);

  const {
    data: monitoringStatus,
    isLoading: isLoadingStatus,
    isError: isErrorStatus,
  } = useQuery<MonitoringStatus>({
    queryKey: ["/api/regulatory-intelligence/status"],
    refetchInterval: 60000,
  });

  const {
    data: alertsData,
    isLoading: isLoadingAlerts,
    isError: isErrorAlerts,
  } = useQuery<{ alerts: RegulatoryAlert[]; unreadCount: number }>({
    queryKey: ["/api/regulatory-alerts"],
  });

  const manualFetchMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/regulatory-intelligence/fetch");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-intelligence/status"] });
      toast({
        title: "Refresh Complete",
        description: `Fetched${data.itemsFetched}items, saved${data.itemsSaved}new`,
      });
    },
    onError: () => {
      toast({
        title: "Refresh failed",
        description: "Could not fetch regulatory updates.",
        variant: "destructive",
      });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (alertId: number) => {
      const res = await apiRequest("POST", `/api/regulatory-alerts/${alertId}/read`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-alerts"] });
    },
  });

  const alerts = alertsData?.alerts ?? [];
  const unreadCount = alertsData?.unreadCount ?? 0;

  const circuitBreakerOpen =
    monitoringStatus?.circuitBreakers?.rssFetch?.state === "open" ||
    monitoringStatus?.circuitBreakers?.aiAnalysis?.state === "open";

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !alert.title?.toLowerCase().includes(query) &&
          !alert.summary?.toLowerCase().includes(query) &&
          !alert.regulation?.toLowerCase().includes(query)
        ) {
          return false;
        }
      }
      if (regulationFilter !== "all" && alert.regulation !== regulationFilter) {
        return false;
      }
      if (impactFilter !== "all" && alert.impactLevel !== impactFilter) {
        return false;
      }
      return true;
    });
  }, [alerts, searchQuery, regulationFilter, impactFilter]);

  const toggleAlertExpanded = (alertId: number) => {
    setExpandedAlerts((prev) => {
      const next = new Set(prev);
      if (next.has(alertId)) {
        next.delete(alertId);
      } else {
        next.add(alertId);
      }
      return next;
    });
  };

  const getCircuitBreakerBadge = (status: CircuitBreakerStatus | null, name: string) => {
    if (!status) {
      return (
        <Badge variant="outline" className="text-xs">
          <Radio className="h-3 w-3 mr-1" /> {name}: Unknown
        </Badge>
      );
    }
    switch (status.state) {
      case "closed":
        return (
          <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
            <Wifi className="h-3 w-3 mr-1" /> {name}: Active
          </Badge>
        );
      case "open":
        return (
          <Badge className="text-xs bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
            <WifiOff className="h-3 w-3 mr-1" /> {name}: Offline
          </Badge>
        );
      case "half-open":
        return (
          <Badge className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
            <AlertOctagon className="h-3 w-3 mr-1" /> {name}: Recovering
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {name}: {status.state}
          </Badge>
        );
    }
  };

  const getSourcesByRegion = () => {
    if (!monitoringStatus?.sources) return {};
    const byRegion: Record<string, typeof monitoringStatus.sources> = {};
    for (const source of monitoringStatus.sources) {
      const region = source.region;
      if (!byRegion[region]) byRegion[region] = [];
      byRegion[region].push(source);
    }
    return byRegion;
  };

  const uniqueRegulations = useMemo(() => {
    const regulations = new Set(alerts.map((a) => a.regulation));
    return Array.from(regulations).sort();
  }, [alerts]);

  return (
    <div className="flex-1 overflow-auto space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <Globe className="h-6 w-6" /> Regulatory Intelligence
          </h1>{" "}
          <p className="text-muted-foreground">
            {" "}
            Real-time regulatory monitoring across {monitoringStatus?.sourcesCount || 0} global
            sources
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-3 flex-wrap">
          {" "}
          {monitoringStatus?.lastFetchTime && (
            <div
              className="flex items-center gap-2 text-sm text-muted-foreground"
              data-testid="text-last-updated"
            >
              {" "}
              <Clock className="h-4 w-4" />{" "}
              <span>
                Updated{" "}
                {formatDistanceToNow(new Date(monitoringStatus.lastFetchTime), { addSuffix: true })}
              </span>{" "}
            </div>
          )}
          <Button
            onClick={() => manualFetchMutation.mutate()}
            disabled={manualFetchMutation.isPending || monitoringStatus?.isRunning}
            data-testid="button-refresh-data"
          >
            {" "}
            {manualFetchMutation.isPending || monitoringStatus?.isRunning ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {manualFetchMutation.isPending ? "Fetching..." : "Refresh Data"}
          </Button>{" "}
          <GriotActionButton
            actionId="regulation.summarize"
            label="Summarise regulation"
            context={{ module: "regulatory" }}
          />{" "}
          <GriotActionButton
            actionId="regulation.impact"
            label="Map impact"
            context={{ module: "regulatory" }}
          />{" "}
        </div>{" "}
      </div>
      <VaultQuerySection />
      {circuitBreakerOpen && (
        <Card
          className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-900/10"
          data-testid="alert-circuit-breaker"
        >
          {" "}
          <CardContent className="py-4">
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />{" "}
              <div>
                {" "}
                <p className="font-medium text-yellow-800 dark:text-yellow-300">
                  Data may be stale
                </p>{" "}
                <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                  {" "}
                  Some regulatory sources are temporarily unavailable due to rate limiting or
                  connectivity issues. The system will automatically retry. You can also try a
                  manual refresh.
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2 text-lg">
                {" "}
                <Zap className="h-5 w-5" /> Source Status
              </CardTitle>{" "}
              <CardDescription>Circuit breaker status for regulatory feeds</CardDescription>{" "}
            </div>{" "}
            <div className="flex items-center gap-2 flex-wrap">
              {" "}
              {isLoadingStatus ? (
                <Skeleton className="h-6 w-24" />
              ) : (
                <>
                  {" "}
                  {getCircuitBreakerBadge(
                    monitoringStatus?.circuitBreakers?.rssFetch ?? null,
                    "RSS Feeds",
                  )}
                  {getCircuitBreakerBadge(
                    monitoringStatus?.circuitBreakers?.aiAnalysis ?? null,
                    "AI Analysis",
                  )}
                  {monitoringStatus?.isMonitoring && (
                    <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      {" "}
                      <Radio className="h-3 w-3 mr-1 animate-pulse" /> Auto-monitoring
                    </Badge>
                  )}
                </>
              )}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {" "}
            <CardTitle className="flex items-center gap-2 text-lg">
              {" "}
              <Bell className="h-5 w-5" /> Regulatory Updates
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount} new
                </Badge>
              )}
            </CardTitle>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Filter className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="text-sm text-muted-foreground">
                {filteredAlerts.length} alerts
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="flex flex-col sm:flex-row gap-3">
            {" "}
            <div className="relative flex-1">
              {" "}
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search alerts by title, content, or regulation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-alerts"
              />{" "}
            </div>{" "}
            <Select value={regulationFilter} onValueChange={setRegulationFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-regulation-filter">
                {" "}
                <SelectValue placeholder="All Regulations" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Regulations</SelectItem>{" "}
                {uniqueRegulations.map((reg) => (
                  <SelectItem key={reg} value={reg}>
                    {regulationLabels[reg] || reg}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={impactFilter} onValueChange={setImpactFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-impact-filter">
                {" "}
                <SelectValue placeholder="All Impact" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Impact</SelectItem>{" "}
                <SelectItem value="critical">Critical</SelectItem>{" "}
                <SelectItem value="high">High</SelectItem>{" "}
                <SelectItem value="medium">Medium</SelectItem>{" "}
                <SelectItem value="low">Low</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {isLoadingAlerts ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16"
              data-testid="empty-state-alerts"
            >
              {" "}
              <Inbox className="h-16 w-16 mb-4 text-muted-foreground opacity-40" />{" "}
              <p className="text-lg font-medium text-foreground">No regulatory updates found</p>{" "}
              <p className="text-sm text-muted-foreground mt-1 max-w-md text-center">
                Regulatory intelligence monitors enforcement actions, new legislation, and framework
                updates across GDPR, MiCA, NDPA, DORA, and 70+ other regulations.
              </p>{" "}
              {searchQuery || regulationFilter !== "all" || impactFilter !== "all" ? (
                <div className="text-center mt-2">
                  {" "}
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your filters or search query
                  </p>{" "}
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchQuery("");
                      setRegulationFilter("all");
                      setImpactFilter("all");
                    }}
                    data-testid="button-clear-filters"
                  >
                    {" "}
                    Clear All Filters
                  </Button>{" "}
                </div>
              ) : (
                <div className="text-center mt-2">
                  {" "}
                  <p className="text-sm">
                    Click the refresh button to fetch the latest regulatory news
                  </p>{" "}
                  <p className="text-xs mt-1">
                    Sources include EU regulations, US FTC, UK ICO, and more
                  </p>{" "}
                  <Button
                    className="mt-4"
                    onClick={() => manualFetchMutation.mutate()}
                    disabled={manualFetchMutation.isPending}
                    data-testid="button-fetch-empty-state"
                  >
                    {" "}
                    {manualFetchMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    Fetch Regulatory Updates
                  </Button>{" "}
                </div>
              )}
            </div>
          ) : (
            <ScrollArea className="h-[600px] pr-4">
              {" "}
              <div className="space-y-3">
                {" "}
                {filteredAlerts.map((alert) => {
                  const isExpanded = expandedAlerts.has(alert.id);
                  const SeverityIcon =
                    alert.impactLevel === "critical" || alert.impactLevel === "high"
                      ? AlertTriangle
                      : alert.impactLevel === "medium"
                        ? AlertCircle
                        : Info;

                  return (
                    <Collapsible
                      key={alert.id}
                      open={isExpanded}
                      onOpenChange={() => toggleAlertExpanded(alert.id)}
                    >
                      {" "}
                      <div
                        className={`rounded-md border p-4 transition-colors ${!alert.isRead ? "bg-accent/20 border-accent/50" : ""}`}
                        data-testid={`card-alert-${alert.id}`}
                      >
                        {" "}
                        <CollapsibleTrigger asChild>
                          <button
                            className="w-full text-left"
                            data-testid={`button-expand-alert-${alert.id}`}
                          >
                            {" "}
                            <div className="flex items-start justify-between gap-3">
                              {" "}
                              <div className="flex-1 min-w-0">
                                {" "}
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  {" "}
                                  <Badge variant="outline" className="text-xs">
                                    {" "}
                                    {regulationLabels[alert.regulation] || alert.regulation}
                                  </Badge>{" "}
                                  <Badge className={`text-xs ${severityColors[alert.impactLevel]}`}>
                                    {" "}
                                    <SeverityIcon className="h-3 w-3 mr-1" />{" "}
                                    {alert.impactLevel.charAt(0).toUpperCase() +
                                      alert.impactLevel.slice(1)}
                                  </Badge>{" "}
                                  {!alert.isRead && (
                                    <span className="h-2 w-2 rounded-full bg-primary" />
                                  )}
                                </div>{" "}
                                <h4 className="font-medium text-sm leading-tight">
                                  {" "}
                                  {alert.title}
                                </h4>{" "}
                                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                  {" "}
                                  <div className="flex items-center gap-1">
                                    {" "}
                                    <Clock className="h-3 w-3" />{" "}
                                    {formatDistanceToNow(new Date(alert.createdAt), {
                                      addSuffix: true,
                                    })}
                                  </div>{" "}
                                  {alert.effectiveDate && (
                                    <div className="flex items-center gap-1">
                                      {" "}
                                      <Calendar className="h-3 w-3" /> Effective:{" "}
                                      {format(new Date(alert.effectiveDate), "MMM d, yyyy")}
                                    </div>
                                  )}
                                </div>{" "}
                              </div>{" "}
                              <div className="shrink-0 flex items-center gap-2">
                                {" "}
                                {!alert.isRead && (
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markReadMutation.mutate(alert.id);
                                    }}
                                    disabled={markReadMutation.isPending}
                                    data-testid={`button-mark-read-${alert.id}`}
                                  >
                                    {" "}
                                    <Check className="h-4 w-4" />{" "}
                                  </Button>
                                )}
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>{" "}
                            </div>{" "}
                          </button>
                        </CollapsibleTrigger>{" "}
                        <CollapsibleContent className="mt-4 pt-4 border-t">
                          {" "}
                          <div className="space-y-4">
                            {" "}
                            <div>
                              {" "}
                              <p className="text-xs font-medium text-muted-foreground mb-1">
                                Summary
                              </p>{" "}
                              <p className="text-sm">{alert.summary}</p>{" "}
                            </div>{" "}
                            <div className="flex flex-wrap items-center gap-3">
                              {" "}
                              {alert.effectiveDate && (
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  {" "}
                                  <Calendar className="h-3 w-3" /> Compliance Deadline:{" "}
                                  {format(new Date(alert.effectiveDate), "MMMM d, yyyy")}
                                </div>
                              )}
                            </div>{" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Button
                                size="sm"
                                onClick={() =>
                                  setViewerData({
                                    id: alert.id,
                                    title: alert.title,
                                    summary: alert.summary,
                                    effectiveDate: alert.effectiveDate,
                                    sourceUrl: alert.sourceUrl || undefined,
                                    regulation:
                                      regulationLabels[alert.regulation] || alert.regulation,
                                  })
                                }
                                data-testid={`button-alert-deepdive-${alert.id}`}
                              >
                                {" "}
                                <BookOpen className="h-4 w-4 mr-2" /> View Deep Analysis
                              </Button>{" "}
                              {alert.sourceUrl && (
                                <Button variant="outline" size="sm" asChild>
                                  <a
                                    href={alert.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    data-testid={`link-alert-source-${alert.id}`}
                                  >
                                    {" "}
                                    <ExternalLink className="h-4 w-4 mr-2" /> External Source
                                  </a>
                                </Button>
                              )}
                            </div>{" "}
                          </div>{" "}
                        </CollapsibleContent>{" "}
                      </div>{" "}
                    </Collapsible>
                  );
                })}
              </div>{" "}
            </ScrollArea>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Building2 className="h-5 w-5" /> Monitored Sources by Region
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              {monitoringStatus?.sourcesCount || 0} regulatory sources across global jurisdictions
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingStatus ? (
              <div className="space-y-2">
                {" "}
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-8" />
                ))}
              </div>
            ) : (
              <ScrollArea className="h-[300px]">
                {" "}
                <div className="space-y-4">
                  {" "}
                  {Object.entries(getSourcesByRegion()).map(([region, sources]) => (
                    <div key={region}>
                      {" "}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {" "}
                        <span className="text-sm font-medium">{region}</span>{" "}
                        <Badge variant="secondary" className="text-xs">
                          {sources.length}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {sources.slice(0, 5).map((source) => (
                          <Badge key={source.id} variant="outline" className="text-xs">
                            {" "}
                            {source.name.split("(")[0].trim()}
                          </Badge>
                        ))}
                        {sources.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{sources.length - 5} more
                          </Badge>
                        )}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </ScrollArea>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5" /> Quick Links
            </CardTitle>{" "}
            <CardDescription>Direct access to regulatory portals</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-2">
            {" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-mica-regulation"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> MiCA Regulation (EU)
              </a>
            </Button>{" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://www.digital-operational-resilience-act.com/"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-dora-info"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> DORA Information
              </a>
            </Button>{" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://gdpr-info.eu/"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-gdpr-info"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> GDPR Official Text
              </a>
            </Button>{" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://www.fatf-gafi.org/en/publications/fatfrecommendations/documents/guidance-rba-virtual-assets-2021.html"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-fatf-guidance"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> FATF Travel Rule Guidance
              </a>
            </Button>{" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://www.aicpa.org/resources/article/soc-2"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-soc2-info"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> SOC 2 Standards (AICPA)
              </a>
            </Button>{" "}
            <Button variant="outline" className="w-full justify-start" asChild>
              <a
                href="https://www.iso.org/standard/27001"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-iso27001-info"
              >
                {" "}
                <FileText className="h-4 w-4 mr-2" /> ISO 27001 Information
              </a>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Curated Regulatory Change Feed */}
      <RegulatoryChangeFeed onViewDetails={setViewerData} />
      <Card data-testid="card-rulemaking-milestones">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5" /> CLARITY Act Rulemaking Milestones
              </CardTitle>
              <CardDescription>
                SEC-CFTC joint rulemaking deadlines under H.R. 3633 — Digital Asset Market Clarity
                Act
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs">
              <Zap className="h-3 w-3 mr-1" />
              H.R. 3633
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                id: "rm_180",
                title: "Joint Digital Asset Definition Rules",
                deadline: "2026-09-20",
                daysFromEnactment: 180,
                status: "in_consultation" as const,
                body: "SEC + CFTC",
                description:
                  "Define boundaries between digital commodities and digital securities, establish criteria for blockchain maturity classification",
              },
              {
                id: "rm_270",
                title: "BSA/AML Compliance Framework for Digital Commodity Intermediaries",
                deadline: "2026-12-19",
                daysFromEnactment: 270,
                status: "pending" as const,
                body: "FinCEN + CFTC",
                description:
                  "Detailed BSA compliance requirements for CFTC-registered digital commodity exchanges, brokers, and dealers",
              },
              {
                id: "rm_270b",
                title: "Offering Statement Requirements & Exemptions",
                deadline: "2026-12-19",
                daysFromEnactment: 270,
                status: "pending" as const,
                body: "SEC",
                description:
                  "Detailed rules for CLARITY Act offering statements including $75M cap mechanics, maturity disclosure requirements, and filing procedures",
              },
              {
                id: "rm_360",
                title: "Cross-Border Digital Asset Transfer Rules",
                deadline: "2027-03-19",
                daysFromEnactment: 360,
                status: "pending" as const,
                body: "SEC + CFTC + FinCEN",
                description:
                  "Joint rules governing cross-border digital asset transfers, FATF Travel Rule implementation, and international regulatory cooperation",
              },
              {
                id: "rm_360b",
                title: "Market Structure & Custody Rules",
                deadline: "2027-03-19",
                daysFromEnactment: 360,
                status: "pending" as const,
                body: "SEC + CFTC",
                description:
                  "Rules governing custody of digital assets by registered intermediaries, segregation requirements, and customer asset protection",
              },
            ].map((milestone) => {
              const daysRemaining = Math.max(
                0,
                Math.ceil(
                  (new Date(milestone.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                ),
              );
              const progress = Math.min(
                100,
                Math.round(
                  ((milestone.daysFromEnactment - daysRemaining) / milestone.daysFromEnactment) *
                    100,
                ),
              );
              const statusConfig = {
                pending: {
                  label: "Pending",
                  color: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
                  icon: Clock,
                },
                in_consultation: {
                  label: "In Consultation",
                  color: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
                  icon: Radio,
                },
                proposed: {
                  label: "Proposed Rule",
                  color: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
                  icon: FileText,
                },
                finalized: {
                  label: "Finalized",
                  color: "bg-green-500/10 text-green-700 dark:text-green-400",
                  icon: Check,
                },
              };
              const s = statusConfig[milestone.status];
              const StatusIcon = s.icon;
              return (
                <div
                  key={milestone.id}
                  className="p-4 rounded-lg border"
                  data-testid={`milestone-${milestone.id}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-medium">{milestone.title}</h4>
                        <Badge variant="outline" className={`text-xs ${s.color}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {s.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{milestone.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-medium">{daysRemaining} days</p>
                      <p className="text-xs text-muted-foreground">{milestone.body}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span>Day {milestone.daysFromEnactment} deadline</span>
                        <span>
                          {new Date(milestone.deadline).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related regulatory monitoring tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/maturity-assessment">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-maturity-assessment"
              >
                {" "}
                <div>
                  <p className="font-medium">Compliance Analytics</p>
                  <p className="text-sm text-muted-foreground">
                    Measure and track compliance maturity
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/regional-compliance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-regional-compliance"
              >
                {" "}
                <div>
                  <p className="font-medium">Regional Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    Jurisdiction-specific requirements
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/policy-workspace">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-policy-workspace"
              >
                {" "}
                <div>
                  <p className="font-medium">Policy Workspace</p>
                  <p className="text-sm text-muted-foreground">
                    Draft and manage compliance policies
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/mica-dora">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-mica-dora"
              >
                {" "}
                <div>
                  <p className="font-medium">MiCA & DORA</p>
                  <p className="text-sm text-muted-foreground">
                    EU crypto and resilience regulations
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <RegulatoryViewerSheet
        open={!!viewerData}
        onOpenChange={(open) => !open && setViewerData(null)}
        data={viewerData}
      />{" "}
    </div>
  );
}
