import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ShieldCheck,
  Zap,
  AlertTriangle,
  Globe,
  Scale,
  CheckCircle2,
  Target,
  ArrowUpRight,
  Fingerprint,
} from "lucide-react";
import { GriotIcon } from "@/components/icons/GriotIcon";
import { motion, AnimatePresence } from "framer-motion";
import { SovereignSeal } from "./SovereignSeal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { RawRegulatoryIngestion } from "@shared/schema";
import { format } from "date-fns";

interface GriotSummary {
  summary?: string;
  impacted_modules?: string[];
  griot_advice?: string;
  probability?: number;
}

interface RegulatoryReviewProps {
  regulation: RawRegulatoryIngestion;
  onApproved?: () => void;
}

export function RegulatoryReview({ regulation, onApproved }: RegulatoryReviewProps) {
  const { toast } = useToast();
  const [isApproving, setIsApproving] = useState(false);
  const summary = regulation.griotSummary as GriotSummary | null;

  if (!summary) {
    return (
      <Card className="border-dashed">
        <CardContent className="pt-6 text-center text-muted-foreground">
          <Zap className="h-8 w-8 mx-auto mb-2 opacity-20" />
          <p>Griot AI analysis pending for this regulation.</p>
        </CardContent>
      </Card>
    );
  }

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await apiRequest("POST", `/api/regulatory-ingestion/approve/${regulation.id}`);
      toast({
        title: "Sovereign Sign SUCCESS",
        description: "Regulation formally approved and alerts enacted.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-ingestion/pending"] });
      onApproved?.();
    } catch (error) {
      toast({
        title: "Sovereign Sign FAILURE",
        description: "Failed to approve regulation. System integrity maintained.",
        variant: "destructive",
      });
    } finally {
      setIsApproving(false);
    }
  };

  const getDriftColor = (score: number) => {
    if (score > 80) return "text-destructive";
    if (score > 50) return "text-orange-500";
    return "text-emerald-500";
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        whileHover={{ scale: 1.005 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <Card
          className={cn(
            "overflow-hidden sovereign-border sovereign-glow transition-all duration-500",
            regulation.jurisdiction === "US-CA" ? "gold-shimmer" : "",
          )}
        >
          <CardHeader className="bg-muted/50 pb-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-background">
                    <Globe className="h-3 w-3 mr-1" />
                    {regulation.jurisdiction}
                  </Badge>
                  {regulation.isDraft && (
                    <Badge
                      variant="secondary"
                      className="bg-orange-500/10 text-orange-500 border-orange-500/20"
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      DRAFT
                    </Badge>
                  )}
                  <Badge variant="outline" className="border-emerald-500/30 text-emerald-600">
                    <Scale className="h-3 w-3 mr-1" />
                    {regulation.sourceName}
                  </Badge>
                </div>
                <CardTitle className="text-xl mt-2 line-clamp-2">
                  {summary.summary || "Regulatory Update Detected"}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Griot-Verified Ingestion • {format(new Date(regulation.ingestedAt!), "PPP")}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="flex flex-col items-end">
                  <div
                    className={cn(
                      "text-3xl font-bold font-mono tracking-tighter",
                      getDriftColor(regulation.driftForecastScore || 0),
                    )}
                  >
                    {regulation.driftForecastScore}
                  </div>
                  <div className="h-1.5 w-16 bg-muted rounded-full mt-1 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${regulation.driftForecastScore}%` }}
                      className={cn(
                        "h-full",
                        regulation.driftForecastScore && regulation.driftForecastScore > 70
                          ? "bg-destructive"
                          : "bg-orange-500",
                      )}
                    />
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground mt-1">
                    Drift Bias
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            {/* Affected Power Modules */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Target className="h-3 w-3" />
                Impacted Power Modules
              </h4>
              <div className="flex flex-wrap gap-2">
                {summary.impacted_modules?.map((module: string) => (
                  <Badge key={module} variant="secondary" className="font-mono text-[10px] py-0.5">
                    {module}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Griot Advice */}
            <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10 relative overflow-hidden group/advice">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/advice:scale-110 transition-transform duration-500">
                <GriotIcon className="h-12 w-12 text-primary" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
              <h4 className="text-sm font-bold flex items-center gap-2 mb-3 text-primary relative z-10">
                <GriotIcon className="h-4 w-4" />
                Griot Predictive Insight
              </h4>
              <p className="text-sm text-foreground/90 leading-relaxed italic relative z-10">
                "{summary.griot_advice || "Reviewing regulatory context for specific guidance."}"
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                  <span>Probability</span>
                  <span>{Math.round((summary.probability || 0.5) * 100)}%</span>
                </div>
                <Progress value={(summary.probability || 0.5) * 100} className="h-1.5" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                  <span>Tenant Exposure</span>
                  <span>{regulation.affectedTenantCount} Orgs</span>
                </div>
                <Progress
                  value={Math.min((regulation.affectedTenantCount || 0) / 5, 100)}
                  className="h-1.5"
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="bg-muted/30 border-t flex justify-between items-center py-4">
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" asChild>
                <a href={regulation.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <ArrowUpRight className="h-4 w-4" />
                  Source Artifact
                </a>
              </Button>
            </div>
            <Button
              onClick={handleApprove}
              disabled={isApproving}
              className="group relative gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 h-10 px-6 transition-all active:scale-95"
            >
              <AnimatePresence mode="wait">
                {isApproving ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-2"
                  >
                    <div className="h-4 w-4 border-2 border-current border-t-transparent animate-spin rounded-full" />
                    <span className="text-xs font-bold uppercase tracking-widest">Enacting...</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-2"
                  >
                    <Fingerprint className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Sovereign Sign
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </>
  );
}
