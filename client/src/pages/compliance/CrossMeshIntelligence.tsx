import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  Shield,
  Zap,
  CheckCircle2,
  TrendingUp,
  Globe,
  Scale,
  Activity,
  ArrowUpRight,
  Info,
  Maximize2,
  Minimize2,
  Search,
  Filter,
  BarChart3,
  Network,
} from "lucide-react";
import { ORACLE_MAPPINGS, getMultiplierEffect } from "@shared/oracle-agent";
import { AISovereigntyGuardrailWidget } from "@/components/dashboard/AISovereigntyGuardrailWidget";
import { cn } from "@/lib/utils";

// Mock data for domains and their framework overlap
const DOMAINS = [
  "Access Control",
  "Data Privacy",
  "Incident Management",
  "Business Continuity",
  "Third-Party Risk",
  "Asset Management",
  "Network Security",
  "Encryption",
];

const FRAMEWORKS = [
  { id: "soc2", label: "SOC 2", color: "text-blue-500", bgColor: "bg-blue-500/10" },
  { id: "iso27001", label: "ISO 27001", color: "text-green-500", bgColor: "bg-green-500/10" },
  { id: "mica", label: "MiCA", color: "text-purple-500", bgColor: "bg-purple-500/10" },
  { id: "dora", label: "DORA", color: "text-orange-500", bgColor: "bg-orange-500/10" },
  { id: "hipaa", label: "HIPAA", color: "text-red-500", bgColor: "bg-red-500/10" },
];

// Utility to generate heatmap intensity
function getIntensity(value: number) {
  if (value >= 90) return "bg-green-500/80 text-white font-bold";
  if (value >= 70) return "bg-green-500/40 text-green-900 dark:text-green-100 font-semibold";
  if (value >= 40) return "bg-amber-500/40 text-amber-900 dark:text-amber-100";
  if (value > 0) return "bg-red-500/20 text-red-900 dark:text-red-100";
  return "bg-slate-100 dark:bg-slate-800/50 text-slate-400";
}

export default function CrossMeshIntelligence() {
  const [viewMode, setViewMode] = useState<"matrix" | "insights">("matrix");
  const [searchTerm, setSearchTerm] = useState("");

  // Calculate global synergy score
  const synergyScore = 78; // Mocked synergy score
  const timeSavedWeeks = 14;

  const multiplierStats = useMemo(() => {
    return ORACLE_MAPPINGS.map((mapping) => ({
      ...mapping,
      multiplier: getMultiplierEffect(mapping.evidenceCode),
    })).sort((a, b) => b.multiplier.count - a.multiplier.count);
  }, []);

  return (
    <div className="flex-1 overflow-auto space-y-6 p-6" data-testid="page-cross-mesh-intelligence">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-primary/5 text-primary border-primary/20 animate-pulse"
          >
            <Zap className="h-3 w-3 mr-1" /> Phase 15: Cross-Mesh Active
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Regulatory Cross-Mesh Intelligence</h1>
        <p className="text-muted-foreground max-w-2xl">
          Visualizing the "Multiplier Effect" of your compliance evidence. One action satisfies
          multiple global and European regulatory frameworks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="md:col-span-1 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Synergy Score
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-primary">{synergyScore}%</div>
            <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider font-bold">
              Evidence Reuse Efficiency
            </p>
            <Progress value={synergyScore} className="h-1.5 mt-3" />
          </CardContent>
        </Card>

        <Card className="md:col-span-1 border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Regulatory ROI
              <Zap className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400">
              {timeSavedWeeks}W
            </div>
            <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider font-bold">
              Estimated Time Saved
            </p>
            <div className="flex items-center gap-1 mt-3 text-[10px] text-emerald-600 dark:text-emerald-500 font-bold">
              <ArrowUpRight className="h-3 w-3" /> 22% improvement from last audit
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 grid grid-cols-2 gap-4">
          <div className="p-4 flex flex-col justify-center border-r">
            <div className="text-2xl font-bold">142</div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
              Total Active Crosswalks
            </p>
          </div>
          <div className="p-4 flex flex-col justify-center">
            <div className="text-2xl font-bold">58%</div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
              European Mesh Readiness
            </p>
          </div>
        </Card>
      </div>

      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList className="bg-background border">
            <TabsTrigger value="matrix" className="gap-2">
              <Network className="h-4 w-4" /> Multiplier Matrix
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-2">
              <Activity className="h-4 w-4" /> Evidence ROI
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search domains..."
                className="pl-8 h-9 w-48 rounded-md border border-input bg-background px-3 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" className="h-9 gap-2">
              <Filter className="h-3.5 w-3.5" /> Filter Frameworks
            </Button>
          </div>
        </div>

        <TabsContent value="matrix" className="m-0">
          <Card className="border-white/10 glass-spatial">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-[200px] border-r">Regulatory Domain</TableHead>
                      {FRAMEWORKS.map((fw) => (
                        <TableHead key={fw.id} className="text-center">
                          <div
                            className={cn(
                              "inline-flex items-center px-2 py-1 rounded text-[10px] font-bold uppercase",
                              fw.bgColor,
                              fw.color,
                            )}
                          >
                            {fw.label}
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DOMAINS.map((domain) => (
                      <TableRow key={domain}>
                        <TableCell className="font-semibold text-sm border-r">{domain}</TableCell>
                        {FRAMEWORKS.map((fw) => {
                          const val = Math.floor(Math.random() * 100); // Mocked heatmap value
                          return (
                            <TableCell key={`${domain}-${fw.id}`} className="p-1">
                              <div
                                className={cn(
                                  "h-12 w-full flex items-center justify-center rounded-sm transition-all hover:scale-105 hover:z-10 cursor-help",
                                  getIntensity(val),
                                )}
                              >
                                <span
                                  className={cn("text-xs", val < 40 ? "opacity-50" : "opacity-100")}
                                >
                                  {val}%
                                </span>
                              </div>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="m-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Top Performing Evidence Artifacts</CardTitle>
                <CardDescription>
                  Evidence with the highest framework multiplier score.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Evidence Code</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Mapped Frameworks</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {multiplierStats.map((item) => (
                      <TableRow key={item.evidenceCode}>
                        <TableCell className="font-mono text-xs text-primary">
                          {item.evidenceCode}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={item.multiplier.count > 3 ? "success" : "secondary"}
                            className="gap-1"
                          >
                            <Zap className="h-3 w-3" /> {item.multiplier.count}x
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {item.multiplier.frameworks.map((fw) => (
                              <Badge
                                key={fw}
                                variant="outline"
                                className="text-[9px] uppercase font-bold px-1 py-0 border-white/20"
                              >
                                {fw}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-8">
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    Cross-Mesh Validation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-600">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">128 Controls Pre-filled</div>
                      <p className="text-xs text-muted-foreground">
                        Successfully mapped via Cross-Mesh links.
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">14 Mesh Gaps</div>
                      <p className="text-xs text-muted-foreground">
                        Unique requirements needing new evidence.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <AISovereigntyGuardrailWidget />

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-blue-500" />
                    Synergy Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Adding **"Proof of Reserves"** evidence will increase your **MiCA** readiness by
                    **12%** and satisfy **4** DORA requirements instantly.
                  </p>
                  <Button className="w-full" size="sm">
                    Focus on Proof of Reserves
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Separator() {
  return <div className="h-px w-full bg-white/10 dark:bg-white/5" />;
}
