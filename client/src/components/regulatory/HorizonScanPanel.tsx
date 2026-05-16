import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Radar,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Zap,
  Shield,
  FileText,
  Settings,
  GraduationCap,
  BarChart3,
  Inbox,
  Loader2,
  Clock,
  Globe,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// ── Types ─────────────────────────────────────────────────────────────────────

interface HorizonActionable {
  businessFunction: string;
  advice: string;
}

interface HorizonAlert {
  id: string;
  headline: string;
  griotAdvice: string;
  urgency: string | null;
  impactLevel: string | null;
  businessFunction: string | null;
  status: string;
  createdAt: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const urgencyConfig: Record<string, { label: string; className: string; icon: typeof AlertTriangle }> = {
  critical: {
    label: "Critical",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200",
    icon: AlertTriangle,
  },
  high: {
    label: "High",
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200",
    icon: AlertCircle,
  },
  medium: {
    label: "Medium",
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200",
    icon: AlertCircle,
  },
  low: {
    label: "Low",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200",
    icon: CheckCircle2,
  },
};

const impactConfig: Record<string, string> = {
  severe: "bg-red-500/10 text-red-700 dark:text-red-400",
  major: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  moderate: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  minor: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const functionIcon: Record<string, typeof Shield> = {
  policy: Shield,
  technology: Settings,
  reporting: FileText,
  process: BarChart3,
  training: GraduationCap,
};

function FunctionBadge({ fn }: { fn: string }) {
  const Icon = functionIcon[fn] ?? Globe;
  return (
    <Badge variant="outline" className="text-xs flex items-center gap-1 capitalize">
      <Icon className="h-3 w-3" />
      {fn}
    </Badge>
  );
}

// ── Ingest Form ───────────────────────────────────────────────────────────────

function HorizonScanIngestForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [regions, setRegions] = useState("US");
  const [content, setContent] = useState("");

  const scanMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/ai-agent/horizon-scan", {
        title,
        regions: regions.split(",").map((r) => r.trim()).filter(Boolean),
        content,
      });
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Signal Processed",
        description: `Intelligence alert saved (ID: ${data.alertId?.slice(0, 8)}…). Actionables pushed to workflows.`,
      });
      setTitle("");
      setContent("");
      onSuccess();
    },
    onError: (err: any) => {
      toast({
        title: "Scan Failed",
        description: err.message || "Could not process regulatory signal.",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="border-dashed border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Send className="h-4 w-4" />
          Ingest New Regulatory Signal
        </CardTitle>
        <CardDescription className="text-xs">
          Paste raw regulatory text — the engine will extract structured, decision-grade intelligence.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs" htmlFor="hs-title">Signal Title</Label>
            <Input
              id="hs-title"
              placeholder="e.g. SEC Cybersecurity Disclosure Rule Update"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs" htmlFor="hs-regions">Regions (comma-separated)</Label>
            <Input
              id="hs-regions"
              placeholder="US, EU, NG"
              value={regions}
              onChange={(e) => setRegions(e.target.value)}
              className="h-8 text-sm"
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs" htmlFor="hs-content">Raw Regulatory Content</Label>
          <Textarea
            id="hs-content"
            placeholder="Paste the full text of the regulatory update, press release, or rule change here…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="text-sm resize-none"
          />
        </div>
        <Button
          size="sm"
          onClick={() => scanMutation.mutate()}
          disabled={!title || !content || scanMutation.isPending}
          className="w-full sm:w-auto"
          data-testid="button-horizon-scan-submit"
        >
          {scanMutation.isPending ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Scanning…</>
          ) : (
            <><Radar className="h-4 w-4 mr-2" />Run Horizon Scan</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// ── Alert Card ────────────────────────────────────────────────────────────────

function HorizonAlertCard({ alert }: { alert: HorizonAlert }) {
  const [open, setOpen] = useState(false);
  const urgency = urgencyConfig[alert.urgency ?? "medium"] ?? urgencyConfig.medium;
  const UrgencyIcon = urgency.icon;

  // Parse griotAdvice lines back into structured function/advice pairs
  const actionables: HorizonActionable[] = (alert.griotAdvice ?? "")
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^\[([A-Z]+)\]\s*(.*)/);
      if (match) return { businessFunction: match[1].toLowerCase(), advice: match[2] };
      return { businessFunction: alert.businessFunction ?? "policy", advice: line };
    });

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        className={`rounded-lg border p-4 transition-all ${urgency.className}`}
        data-testid={`horizon-alert-${alert.id.slice(0, 8)}`}
      >
        <CollapsibleTrigger asChild>
          <button className="w-full text-left" data-testid={`button-expand-horizon-${alert.id.slice(0, 8)}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge className={`text-xs border ${urgency.className}`}>
                    <UrgencyIcon className="h-3 w-3 mr-1" />
                    {urgency.label}
                  </Badge>
                  {alert.impactLevel && (
                    <Badge variant="outline" className={`text-xs ${impactConfig[alert.impactLevel] ?? ""}`}>
                      Impact: {alert.impactLevel}
                    </Badge>
                  )}
                  {alert.businessFunction && <FunctionBadge fn={alert.businessFunction} />}
                </div>
                <p className="font-medium text-sm leading-snug">{alert.headline}</p>
                <p className="text-xs opacity-70 mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                </p>
              </div>
              <div className="shrink-0 mt-0.5">
                {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </div>
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="mt-4 pt-4 border-t border-current/20 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-60">
              {actionables.length} Actionable{actionables.length !== 1 ? "s" : ""} Generated
            </p>
            <div className="space-y-2">
              {actionables.map((a, i) => {
                const Icon = functionIcon[a.businessFunction] ?? Globe;
                return (
                  <div key={i} className="flex gap-2.5 items-start bg-background/40 rounded-md p-2.5">
                    <div className="shrink-0 mt-0.5 p-1 rounded bg-background/60">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium capitalize mb-0.5">{a.businessFunction}</p>
                      <p className="text-xs leading-relaxed opacity-90">{a.advice}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

// ── Main Panel ────────────────────────────────────────────────────────────────

export function HorizonScanPanel() {
  const { data, isLoading } = useQuery<{ alerts: HorizonAlert[]; total: number }>({
    queryKey: ["/api/ai-agent/horizon-scan"],
    refetchInterval: 60_000,
  });

  const alerts = data?.alerts ?? [];

  return (
    <div className="space-y-4" data-testid="section-horizon-scan">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Radar className="h-5 w-5" />
                Horizon Scanning Intelligence
                {alerts.length > 0 && (
                  <Badge variant="secondary" className="ml-1">{alerts.length}</Badge>
                )}
              </CardTitle>
              <CardDescription>
                AI-processed regulatory signals → decision-grade actionables, pushed directly to workflows
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                <Zap className="h-3 w-3 mr-1 animate-pulse" />
                Live Engine
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <HorizonScanIngestForm
            onSuccess={() =>
              queryClient.invalidateQueries({ queryKey: ["/api/ai-agent/horizon-scan"] })
            }
          />

          {isLoading ? (
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground" data-testid="horizon-empty-state">
              <Inbox className="h-14 w-14 mb-3 opacity-30" />
              <p className="font-medium">No signals processed yet</p>
              <p className="text-sm mt-1 text-center max-w-xs">
                Paste a regulatory update above to generate your first decision-grade intelligence report.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[520px] pr-3">
              <div className="space-y-3 pt-2">
                {alerts.map((alert) => (
                  <HorizonAlertCard key={alert.id} alert={alert} />
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
