import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download, FileSpreadsheet, FileText, BarChart3, 
  Shield, Target, AlertTriangle, TrendingUp, Clock,
  CheckCircle2, RefreshCw, History
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

interface ScorecardData {
  generatedAt: string;
  sections: {
    summary: {
      totalRisks: number;
      openRisks: number;
      criticalRisks: number;
      totalControls: number;
      implementedControls: number;
      controlCoverage: number;
      activeDsars: number;
      openIncidents: number;
      maturityScore: number;
    };
    riskBreakdown?: {
      bySeverity: Record<string, number>;
      byStatus: Record<string, number>;
    };
    controlBreakdown?: {
      byStatus: Record<string, number>;
    };
    maturityTrend?: Array<{ date: string; score: number }>;
  };
}

function StatCard({ label, value, icon: Icon, status }: { label: string; value: string | number; icon: any; status?: string }) {
  const statusColor = status === 'good' ? 'text-green-500' : status === 'warning' ? 'text-amber-500' : status === 'critical' ? 'text-red-500' : 'text-muted-foreground';
  return (
    <div className="p-4 rounded-xl border bg-card" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${statusColor}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

export default function ScorecardExport() {
  const [format, setFormat] = useState("json");
  const [includeRisks, setIncludeRisks] = useState(true);
  const [includeControls, setIncludeControls] = useState(true);
  const [includeMaturity, setIncludeMaturity] = useState(true);
  const [scorecard, setScorecard] = useState<ScorecardData | null>(null);

  const { data: exportHistory } = useQuery<any[]>({
    queryKey: ["/api/exports/history"],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/exports/scorecard", {
        format,
        includeRisks,
        includeControls,
        includeMaturity,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setScorecard(data);
      queryClient.invalidateQueries({ queryKey: ["/api/exports/history"] });
    },
  });

  const downloadScorecard = () => {
    if (!scorecard) return;
    
    if (format === "csv") {
      const summary = scorecard.sections.summary;
      const lines = [
        "Metric,Value",
        `Total Risks,${summary.totalRisks}`,
        `Open Risks,${summary.openRisks}`,
        `Critical Risks,${summary.criticalRisks}`,
        `Total Controls,${summary.totalControls}`,
        `Implemented Controls,${summary.implementedControls}`,
        `Control Coverage,${summary.controlCoverage}%`,
        `Active DSARs,${summary.activeDsars}`,
        `Open Incidents,${summary.openIncidents}`,
        `Maturity Score,${summary.maturityScore}%`,
      ];
      
      if (scorecard.sections.riskBreakdown) {
        lines.push("", "Risk Breakdown by Severity");
        Object.entries(scorecard.sections.riskBreakdown.bySeverity).forEach(([k, v]) => {
          lines.push(`${k},${v}`);
        });
      }
      
      const blob = new Blob([lines.join("\n")], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `compliance-scorecard-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const blob = new Blob([JSON.stringify(scorecard, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `compliance-scorecard-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const summary = scorecard?.sections?.summary;

  return (
    <div className="space-y-6" data-testid="scorecard-export-page">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileSpreadsheet className="h-6 w-6 text-primary" />
          Compliance Scorecard Export
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate board-level compliance reports for stakeholders and auditors
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Export Configuration</CardTitle>
            <CardDescription>Choose what to include in your scorecard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs mb-1.5 block">Export Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger data-testid="select-export-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">JSON (Structured)</SelectItem>
                  <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-3">
              <Label className="text-xs">Include Sections</Label>
              <div className="flex items-center gap-2">
                <Checkbox id="risks" checked={includeRisks} onCheckedChange={(c) => setIncludeRisks(!!c)} data-testid="checkbox-include-risks" />
                <label htmlFor="risks" className="text-sm">Risk Breakdown</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="controls" checked={includeControls} onCheckedChange={(c) => setIncludeControls(!!c)} data-testid="checkbox-include-controls" />
                <label htmlFor="controls" className="text-sm">Control Coverage</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="maturity" checked={includeMaturity} onCheckedChange={(c) => setIncludeMaturity(!!c)} data-testid="checkbox-include-maturity" />
                <label htmlFor="maturity" className="text-sm">Maturity Trends</label>
              </div>
            </div>

            <Button 
              className="w-full" 
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              data-testid="button-generate-scorecard"
            >
              {generateMutation.isPending ? (
                <><RefreshCw className="h-4 w-4 mr-1 animate-spin" /> Generating...</>
              ) : (
                <><BarChart3 className="h-4 w-4 mr-1" /> Generate Scorecard</>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {summary ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Scorecard generated at {new Date(scorecard!.generatedAt).toLocaleString()}</span>
                </div>
                <Button variant="outline" size="sm" onClick={downloadScorecard} data-testid="button-download-scorecard">
                  <Download className="h-4 w-4 mr-1" />
                  Download {format.toUpperCase()}
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <StatCard label="Total Risks" value={summary.totalRisks} icon={Target} status={summary.criticalRisks > 0 ? 'critical' : 'good'} />
                <StatCard label="Open Risks" value={summary.openRisks} icon={AlertTriangle} status={summary.openRisks > 10 ? 'critical' : summary.openRisks > 5 ? 'warning' : 'good'} />
                <StatCard label="Control Coverage" value={`${summary.controlCoverage}%`} icon={Shield} status={summary.controlCoverage >= 80 ? 'good' : summary.controlCoverage >= 50 ? 'warning' : 'critical'} />
                <StatCard label="Maturity Score" value={`${summary.maturityScore}%`} icon={TrendingUp} status={summary.maturityScore >= 70 ? 'good' : 'warning'} />
                <StatCard label="Active DSARs" value={summary.activeDsars} icon={Clock} />
                <StatCard label="Open Incidents" value={summary.openIncidents} icon={AlertTriangle} status={summary.openIncidents > 3 ? 'warning' : 'good'} />
              </div>

              {scorecard?.sections.riskBreakdown && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Risk Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(scorecard.sections.riskBreakdown.bySeverity).map(([level, count]) => {
                        const colors: Record<string, string> = { critical: 'bg-red-500', high: 'bg-amber-500', medium: 'bg-yellow-400', low: 'bg-green-500' };
                        const total = summary.totalRisks || 1;
                        return (
                          <div key={level} className="flex items-center gap-3">
                            <span className="text-xs font-medium w-16 capitalize">{level}</span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div className={`h-full rounded-full ${colors[level] || 'bg-muted-foreground'}`} style={{ width: `${(count / total) * 100}%` }} />
                            </div>
                            <span className="text-xs font-medium w-8 text-right">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FileSpreadsheet className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground mb-1">No scorecard generated yet</p>
                <p className="text-xs text-muted-foreground/60">Configure options and click Generate to create a compliance scorecard</p>
              </CardContent>
            </Card>
          )}

          {exportHistory && exportHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <History className="h-4 w-4" /> Export History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {exportHistory.slice(0, 5).map((exp: any, i: number) => (
                    <div key={exp.id || i} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-xs" data-testid={`export-history-${i}`}>
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{exp.exportType || 'Scorecard'}</span>
                        <Badge variant="outline" className="text-[10px]">{exp.format || 'json'}</Badge>
                      </div>
                      <span className="text-muted-foreground">{exp.createdAt ? new Date(exp.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CrossFeatureLinks links={[
        FEATURE_LINKS.riskAssessment,
        FEATURE_LINKS.controlsLibrary,
        FEATURE_LINKS.maturityAssessment,
        FEATURE_LINKS.gapAssessment,
      ]} />
    </div>
  );
}