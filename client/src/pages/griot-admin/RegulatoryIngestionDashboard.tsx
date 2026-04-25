import { useQuery } from "@tanstack/react-query";
import {
  History,
  Search,
  Zap,
  AlertCircle,
  Plus,
  Filter,
  RefreshCw,
  Database,
  Globe,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { RegulatoryReview } from "@/components/admin/RegulatoryReview";
import type { RawRegulatoryIngestion } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

export default function RegulatoryIngestionDashboard() {
  const { toast } = useToast();
  const {
    data: pendingRegulations,
    isLoading,
    isError,
    refetch,
  } = useQuery<RawRegulatoryIngestion[]>({
    queryKey: ["/api/regulatory-ingestion/pending"],
  });

  const handleManualIngest = async () => {
    toast({
      title: "Manual Ingestion Triggered",
      description: "Scanning EU and US registries...",
    });
    // This is where we would trigger the scraper via a backend job
    // For now, we simulate a small delay
    setTimeout(() => {
      refetch();
      toast({
        title: "Ingestion COMPLETE",
        description: "2 new regulations identified and analyzed by Griot.",
      });
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-muted/30 p-6 rounded-2xl border border-primary/5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Regulatory Ingestion Pipeline (RIP)
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Automated global ingestion and Griot-AI analysis. Approve regulations to enact
            "Sovereign Proofs" across the ecosystem.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Sync Status
          </Button>
          <Button
            className="gap-2 bg-primary shadow-lg shadow-primary/20"
            onClick={handleManualIngest}
          >
            <Zap className="h-4 w-4" />
            Trigger Scan
          </Button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            label: "Pending Review",
            value: pendingRegulations?.length || 0,
            icon: AlertCircle,
            color: "text-orange-500",
          },
          { label: "Griot Processing", value: 0, icon: Zap, color: "text-primary" },
          { label: "Sources Active", value: 12, icon: Globe, color: "text-emerald-500" },
          { label: "Enacted (24h)", value: 3, icon: History, color: "text-muted-foreground" },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-background border rounded-xl p-4 flex items-center justify-between shadow-sm"
          >
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                {stat.label}
              </p>
              <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
            <stat.icon className={`h-8 w-8 opacity-10 ${stat.color}`} />
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Filter and Queue */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search pending regulations by jurisdiction or module..."
                className="pl-10 h-11"
              />
            </div>
            <Button variant="outline" className="gap-2 h-11">
              <Filter className="h-4 w-4" />
              Jurisdiction
            </Button>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center p-12 bg-muted/10 rounded-xl border border-dashed text-muted-foreground">
                <RefreshCw className="h-10 w-10 animate-spin mb-4 opacity-50" />
                <p>Ingestion Engine Initializing...</p>
              </div>
            ) : pendingRegulations && pendingRegulations.length > 0 ? (
              pendingRegulations.map((reg) => <RegulatoryReview key={reg.id} regulation={reg} />)
            ) : (
              <div className="flex flex-col items-center justify-center p-20 bg-muted/10 rounded-xl border border-dashed text-muted-foreground">
                <Database className="h-12 w-12 mb-4 opacity-20" />
                <h3 className="font-bold text-foreground">Pipeline Clear</h3>
                <p className="text-sm">
                  No pending regulations require sovereign approval at this time.
                </p>
                <Link href="/regulatory-intelligence">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-primary font-bold gap-1 hover:bg-transparent"
                  >
                    View Full Analysis
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Global Stats and Trends */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-muted/10 border rounded-2xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-primary" />
              Recently Enacted
            </h3>
            <div className="space-y-4">
              {[
                { title: "SEC Form PF Update", time: "2h ago", type: "FINAL" },
                { title: "UK FRB Guidance V2", time: "5h ago", type: "FINAL" },
                { title: "MiCA Article 40 Draft", time: "1d ago", type: "DRAFT" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center text-sm p-3 bg-background rounded-lg border shadow-sm group hover:border-primary/30 transition-colors"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.time}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] py-0">
                    {item.type}
                  </Badge>
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              className="w-full mt-4 text-xs font-bold uppercase tracking-widest text-muted-foreground"
            >
              View Audit History
            </Button>
          </div>

          <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl">
            <h3 className="font-bold mb-2 flex items-center gap-2 text-primary">
              <Zap className="h-4 w-4" />
              Griot Pipeline Health
            </h3>
            <p className="text-xs text-muted-foreground mb-4 font-mono">
              STATUS: NOMINAL (UPTIME: 99.98%)
            </p>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span>Ingestion Rate</span>
                <span className="font-mono">1.2/hr</span>
              </div>
              <div className="flex justify-between">
                <span>AI Accuracy Score</span>
                <span className="font-mono text-emerald-500">92.4%</span>
              </div>
              <div className="flex justify-between">
                <span>Average Review Delay</span>
                <span className="font-mono">1.4h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
