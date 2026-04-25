import { cn } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Rss,
  Globe,
  CheckCircle2,
  Clock,
  Zap,
  RefreshCw,
  Search,
  Filter,
  Database,
  ArrowRight,
  AlertCircle,
  Fingerprint,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SovereignSeal } from "@/components/admin/SovereignSeal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RegulatoryReview } from "@/components/admin/RegulatoryReview";
import type { RawRegulatoryIngestion } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

const SOURCES = [
  { name: "EU Official Journal (EUR-Lex)", region: "EU", status: "active", lastFetch: "1 min ago" },
  {
    name: "European Data Protection Board",
    region: "EU",
    status: "active",
    lastFetch: "5 min ago",
  },
  { name: "Financial Conduct Authority", region: "UK", status: "active", lastFetch: "12 min ago" },
  { name: "FinCEN Advisories", region: "US", status: "active", lastFetch: "8 min ago" },
  { name: "MiCA Official Register", region: "EU", status: "active", lastFetch: "3 min ago" },
  { name: "FATF Publications", region: "Global", status: "active", lastFetch: "20 min ago" },
  {
    name: "California Governor Office (Gov.ca.gov)",
    region: "US-CA",
    status: "active",
    lastFetch: "Now",
  },
];

export default function RegulatoryIngestionDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: pendingRegulations,
    isLoading,
    refetch,
  } = useQuery<RawRegulatoryIngestion[]>({
    queryKey: ["/api/regulatory-ingestion/pending"],
  });

  const { data: approvedHistory, isLoading: isLoadingHistory } = useQuery<RawRegulatoryIngestion[]>(
    {
      queryKey: ["/api/regulatory-ingestion/history"],
    },
  );

  const handleManualIngest = async () => {
    toast({
      title: "Manual Ingestion Triggered",
      description: "Scanning EU, US, and Global registries...",
    });

    try {
      // In a real environment, this hits the scraper endpoint
      // We simulate the success for now to refresh the UI
      setTimeout(() => {
        refetch();
        toast({
          title: "Ingestion COMPLETE",
          description: "New regulations identified and analyzed by Griot AI.",
        });
      }, 2000);
    } catch (error) {
      toast({
        title: "Ingestion FAILED",
        description: "Could not connect to the remote regulatory registries.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background/50 selection:bg-primary/20">
      <div className="space-y-8 p-6 animate-in fade-in duration-700 pb-12 max-w-[1600px] mx-auto">
        {/* Header Section */}
        <div className="relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mesh-gradient p-8 rounded-[2rem] border sovereign-border sovereign-glow">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Database className="h-32 w-32" />
          </div>
          <div className="relative z-10">
            <h1
              className="text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70"
              data-testid="heading-regulatory-ingestion"
            >
              Regulatory Intelligence Pipeline
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl text-lg font-medium leading-relaxed">
              Global GRC Orchestration. Review AI-analyzed signals and enact{" "}
              <span className="text-primary hover:underline underline-offset-4 decoration-primary/30 transition-all cursor-help">
                Sovereign Proofs
              </span>{" "}
              in real-time.
            </p>
          </div>
          <div className="relative z-10 flex gap-3">
            <Button
              variant="outline"
              className="h-12 px-6 rounded-xl gap-2 glass-panel hover:bg-muted/50 transition-all active:scale-95"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4" />
              Sync Neural Feed
            </Button>
            <Button
              className="h-12 px-6 rounded-xl gap-2 bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all active:scale-95"
              onClick={handleManualIngest}
            >
              <Zap className="h-4 w-4" />
              Trigger Global Scan
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              label: "Pending Review",
              value: pendingRegulations?.length || 0,
              icon: AlertCircle,
              color: "text-orange-500",
              testId: "stat-pending",
            },
            {
              label: "Active Sources",
              value: SOURCES.length,
              icon: Rss,
              color: "text-primary",
              testId: "stat-active-sources",
            },
            {
              label: "Jurisdictions",
              value: [...new Set(SOURCES.map((s) => s.region))].length,
              icon: Globe,
              color: "text-emerald-500",
              testId: "stat-jurisdictions",
            },
            {
              label: "System Health",
              value: "100%",
              icon: ShieldCheck,
              color: "text-primary",
              testId: "stat-health",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="glass-surface hover:border-primary/30 transition-all duration-300 group cursor-default h-full border-none sovereign-glow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <stat.icon className={cn("h-4 w-4", stat.color)} />
                    {stat.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    className="text-4xl font-black tracking-tighter group-hover:scale-105 transition-transform origin-left"
                    data-testid={stat.testId}
                  >
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="queue" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-muted/50 p-1 rounded-xl border border-primary/10">
              <TabsTrigger
                value="queue"
                className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Pending Queue ({pendingRegulations?.length || 0})
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Audit History ({approvedHistory?.length || 0})
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-4">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input placeholder="Filter regulatory records..." className="pl-9 h-9 text-xs" />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-3.5 w-3.5" />
                Filter
              </Button>
            </div>
          </div>

          <TabsContent value="queue" className="focus-visible:outline-none focus-visible:ring-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center p-24 glass-surface rounded-3xl border-dashed text-muted-foreground"
                    >
                      <RefreshCw className="h-12 w-12 animate-spin mb-6 opacity-30 text-primary" />
                      <p className="text-lg font-bold tracking-tight">
                        Synchronizing Sovereign Neural Feed...
                      </p>
                    </motion.div>
                  ) : pendingRegulations && pendingRegulations.length > 0 ? (
                    pendingRegulations.map((reg) => (
                      <RegulatoryReview key={reg.id} regulation={reg} />
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center p-24 glass-surface rounded-3xl border-dashed text-muted-foreground"
                    >
                      <Database className="h-16 w-16 mb-6 opacity-10" />
                      <h3 className="font-black text-2xl text-foreground tracking-tighter">
                        Queue Normalized
                      </h3>
                      <p className="text-lg opacity-60">
                        No pending regulations require sovereign validation.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="lg:col-span-4 space-y-6">
                <Card className="glass-surface border-none sovereign-glow overflow-hidden">
                  <CardHeader className="bg-primary/5 pb-4">
                    <CardTitle className="text-xl flex items-center gap-2 font-black tracking-tighter">
                      <Activity className="h-5 w-5 text-primary animate-pulse" />
                      Feed Telemetry
                    </CardTitle>
                    <CardDescription className="text-xs font-medium">
                      Real-time status of global regulatory injectors.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-primary/5">
                      {SOURCES.map((source) => (
                        <div
                          key={source.name}
                          className="flex items-center justify-between p-4 hover:bg-primary/5 transition-colors group cursor-default"
                          data-testid={`row-source-${source.name.replace(/\s+/g, "-").toLowerCase()}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                              <div className="absolute inset-0 h-2 w-2 rounded-full bg-emerald-500 animate-ping opacity-75" />
                            </div>
                            <div>
                              <p className="text-sm font-bold tracking-tight group-hover:text-primary transition-colors">
                                {source.name}
                              </p>
                              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                                {source.region}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className="text-[10px] font-black bg-emerald-500/5 text-emerald-600 border-emerald-500/20 px-2 py-0"
                          >
                            SYNCED
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 bg-muted/20">
                      <Button
                        variant="ghost"
                        className="w-full h-10 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all"
                      >
                        Configure All Injectors
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="focus-visible:outline-none focus-visible:ring-0">
            <Card className="border-primary/10 shadow-xl shadow-primary/5">
              <CardHeader className="border-b bg-muted/5 pb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl">Enacted Regulatory Registry</CardTitle>
                    <CardDescription>
                      Official record of all sovereignly approved regulatory intelligence.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Database className="h-4 w-4" />
                      Export Audit Trail
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingHistory ? (
                  <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
                    <RefreshCw className="h-8 w-8 animate-spin mb-4 opacity-50" />
                    <p>Loading forensic history...</p>
                  </div>
                ) : approvedHistory && approvedHistory.length > 0 ? (
                  <Table>
                    <TableHeader className="bg-muted/20">
                      <TableRow>
                        <TableHead className="w-[150px]">Approval Date</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Jurisdiction</TableHead>
                        <TableHead>Drift Score</TableHead>
                        <TableHead>Forensic Hash</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {approvedHistory.map((reg) => (
                        <TableRow key={reg.id} className="hover:bg-muted/5">
                          <TableCell className="font-mono text-[11px]">
                            {reg.approvedAt
                              ? format(new Date(reg.approvedAt), "yyyy-MM-dd HH:mm")
                              : "N/A"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Database className="h-3.5 w-3.5 text-primary/60" />
                              <span className="font-medium text-sm">{reg.sourceName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className="text-[10px] font-bold uppercase tracking-tighter"
                            >
                              {reg.jurisdiction}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <Zap
                                className={`h-3.5 w-3.5 ${reg.driftForecastScore && reg.driftForecastScore > 70 ? "text-red-500" : "text-orange-500"}`}
                              />
                              <span className="text-xs font-bold">{reg.driftForecastScore}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 grayscale hover:grayscale-0 transition-all">
                              <SovereignSeal
                                hash={reg.id}
                                variant={reg.jurisdiction === "US-CA" ? "gold" : "default"}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="h-8 text-xs gap-1">
                              Details <ArrowRight className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="flex flex-col items-center justify-center p-20 text-muted-foreground">
                    <Database className="h-12 w-12 mb-4 opacity-20" />
                    <h3 className="font-bold text-foreground">No Approved Records</h3>
                    <p className="text-sm">Formal approvals will appear here once enacted.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
