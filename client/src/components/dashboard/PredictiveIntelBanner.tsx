import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Zap, ArrowRight, X, TrendingUp, Info, ExternalLink } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { GriotPredictiveAlert } from "@shared/schema";
import { useState } from "react";
import { Link } from "wouter";

export function PredictiveIntelBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const { data: alerts, isLoading } = useQuery<GriotPredictiveAlert[]>({
    queryKey: ["/api/regulatory-ingestion/active-alerts"],
  });

  if (isLoading || !alerts || alerts.length === 0 || !isVisible) {
    return null;
  }

  const activeAlert = alerts[0]; // Show the most recent active alert

  return (
    <div className="mb-8 animate-in slide-in-from-top duration-500">
      <Alert className="relative overflow-hidden border-2 border-primary/20 bg-primary/5 shadow-lg shadow-primary/5">
        <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
          <Zap className="h-16 w-16 text-primary" />
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-start pr-8">
          <div className="bg-primary/10 p-3 rounded-xl">
            <Zap className="h-6 w-6 text-primary animate-pulse" />
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <AlertTitle className="text-lg font-bold flex items-center gap-2 mb-0">
                Griot Predictive Intel
              </AlertTitle>
              <Badge
                variant="secondary"
                className="bg-primary/20 text-primary border-primary/10 text-[10px] font-bold tracking-wider uppercase"
              >
                Early Warning
              </Badge>
              <Badge
                variant="outline"
                className="text-[10px] font-bold border-orange-500/30 text-orange-600"
              >
                <TrendingUp className="h-3 w-3 mr-1" />
                Drift: {activeAlert.driftScore}
              </Badge>
            </div>

            <AlertDescription className="text-foreground/80 leading-relaxed text-sm">
              <span className="font-bold block text-foreground mb-1">{activeAlert.headline}</span>
              {activeAlert.griotAdvice}
            </AlertDescription>

            <div className="pt-2 flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                <Info className="h-3.5 w-3.5" />
                Probability: {Math.round((activeAlert.probabilityOfEnactment || 0.5) * 100)}%
              </div>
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
          </div>

          <div className="hidden md:flex flex-col items-center justify-center border-l border-primary/10 pl-6 gap-1">
            <div className="text-2xl font-bold font-mono text-primary">
              {activeAlert.driftScore}
            </div>
            <div className="text-[10px] font-bold uppercase text-muted-foreground whitespace-nowrap">
              Drift Impact
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => setIsVisible(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </Alert>
    </div>
  );
}
