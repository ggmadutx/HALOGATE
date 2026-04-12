import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  Zap,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  History,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { OversightActionCenter } from "@/components/compliance/OversightActionCenter";
import { AuditArchiveManager } from "@/components/oversight/AuditArchiveManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scan, Database } from "lucide-react";

interface SentinelDetection {
  id: string;
  createdAt: string;
  alert: {
    regulation: string;
    impactLevel: string;
    title: string;
    summary: string;
  };
}

interface RemediationPlan {
  id: string;
  title: string;
  description: string;
  priority: string | number; // Support both old and new schema variants
  status: "draft" | "active" | "completed" | "stalled";
  createdAt: string;
}

/**
 * Regulatory Sentinel Oversight Hub
 * 
 * Final piece of the HALOGATE Autonomous Fleet.
 * Provides human-in-the-loop control over AI-generated remediation and detections.
 */
export default function SentinelOversight() {
  const { toast } = useToast();

  // 1. Fetch Sentinel Detections
  const { data: detections, isLoading: loadingDetections, isError: isErrorDetections } = useQuery<SentinelDetection[]>({
    queryKey: ["/api/compliance/sentinel/detections"],
  });

  // 2. Fetch Remediation Inbox (Draft Plans)
  const { data: inboxPlans, isLoading: loadingInbox, isError: isErrorInbox } = useQuery<RemediationPlan[]>({
    queryKey: ["/api/compliance/remediation/inbox"],
  });

  return (
    <div className="flex-1 space-y-6 p-8 pt-6 min-h-screen bg-background/95">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Regulatory Sentinel Oversight
          </h2>
          <p className="text-muted-foreground flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            Human-in-the-loop control for the HALOGATE Autonomous Fleet
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1 border-primary/30 bg-primary/5 text-primary animate-pulse">
            <Zap className="mr-1 h-3 w-3 fill-primary" />
            Fleets Active: Sentinel & Remediation
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="oversight" className="space-y-6">
        <TabsList className="grid grid-cols-2 w-[400px] border-primary/20 bg-muted/30">
          <TabsTrigger value="oversight" className="gap-2">
            <Zap className="h-4 w-4" />
            Active Oversight
          </TabsTrigger>
          <TabsTrigger value="archive" className="gap-2">
            <Database className="h-4 w-4" />
            Audit Archive & Gaps
          </TabsTrigger>
        </TabsList>

        <TabsContent value="oversight" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            {/* SENTINEL FEED - Left Side */}
            <Card className="lg:col-span-4 border-primary/10 bg-card/60 backdrop-blur-sm overflow-hidden flex flex-col">
              <CardHeader className="border-b border-primary/5 bg-muted/20">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-destructive" />
                      Sentinel Detection Feed
                    </CardTitle>
                    <CardDescription>
                      Real-time regulatory shifts matched to your org profile
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">
                    {detections?.length || 0} Open Detections
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <ScrollArea className="h-[600px]">
                  <div className="p-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {detections?.map((detection) => (
                        <motion.div
                          key={detection.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="group relative rounded-lg border border-muted p-4 hover:border-primary/50 transition-all duration-300 bg-gradient-to-br from-background to-muted/30 shadow-sm"
                        >
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2">
                                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                                  {detection.alert.regulation}
                                </Badge>
                                <Badge variant="outline" className="text-[10px] uppercase tracking-tighter">
                                  {detection.alert.impactLevel} Impact
                                </Badge>
                              </div>
                              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                {detection.alert.title}
                              </h4>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {detection.alert.summary}
                              </p>
                              <div className="flex items-center gap-4 pt-2 text-[11px] text-muted-foreground font-medium">
                                <span className="flex items-center gap-1 uppercase tracking-widest">
                                  <ShieldCheck className="h-3 w-3" />
                                  Confidence: High (Agentic)
                                </span>
                                <span className="flex items-center gap-1 uppercase tracking-widest">
                                  <Clock className="h-3 w-3" />
                                  Detected: {format(new Date(detection.createdAt), "MMM d, HH:mm")}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <Button variant="ghost" size="icon" className="h-8 w-8 group-hover:bg-primary group-hover:text-primary-foreground rounded-full shadow-none hover:shadow-lg transition-all">
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {(!detections || detections.length === 0) && !loadingDetections && (
                        <div className="flex flex-col items-center justify-center h-48 space-y-3 opacity-50 grayscale">
                          <ShieldCheck className="h-12 w-12 text-muted-foreground" />
                          <p className="text-sm font-medium">Sentinel scanning complete. No new impacts.</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* REMEDIATION INBOX - Right Side */}
            <Card className="lg:col-span-3 border-primary/10 bg-card/60 backdrop-blur-sm shadow-xl flex flex-col">
              <CardHeader className="border-b border-primary/5 bg-primary/5">
                <div className="space-y-1">
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Remediation Inbox
                  </CardTitle>
                  <CardDescription>
                    AI-generated plans awaiting officer signature
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <ScrollArea className="h-[500px]">
                  <div className="p-4 space-y-4">
                    <AnimatePresence mode="popLayout">
                      {inboxPlans?.map((plan) => (
                        <motion.div
                          key={plan.id}
                          layout
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.9, opacity: 0 }}
                          className="rounded-xl border border-primary/20 p-5 bg-gradient-to-tr from-background/80 to-primary/5 relative overflow-hidden group shadow-md"
                        >
                          <div className="absolute top-0 right-0 p-2 opacity-5">
                            <FileText className="h-12 w-12" />
                          </div>
                          
                          <div className="space-y-4 relative z-10">
                            <div className="flex items-center justify-between">
                              <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                                Awaiting Review
                              </Badge>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                                <History className="h-3 w-3" />
                                Generated: {format(new Date(plan.createdAt), "MMM d, HH:mm")}
                              </span>
                            </div>
                            
                            <div>
                              <h4 className="font-bold text-lg leading-tight mb-1">{plan.title}</h4>
                              <p className="text-sm text-muted-foreground leading-relaxed italic">
                                "{plan.description}"
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="rounded-lg bg-muted/50 p-2 border border-muted flex flex-col items-center">
                                  <span className="text-[10px] text-muted-foreground uppercase font-semibold">Priority</span>
                                  <span className="font-bold text-primary capitalize">{plan.priority}</span>
                              </div>
                              <div className="rounded-lg bg-muted/50 p-2 border border-muted flex flex-col items-center">
                                  <span className="text-[10px] text-muted-foreground uppercase font-semibold">Impact</span>
                                  <span className="font-bold text-primary">Global</span>
                              </div>
                            </div>

                            <OversightActionCenter 
                              remediationId={plan.id}
                              title={plan.title}
                              status={plan.status}
                            />
                          </div>
                        </motion.div>
                      ))}
                      {(!inboxPlans || inboxPlans.length === 0) && !loadingInbox && (
                        <div className="flex flex-col items-center justify-center h-64 space-y-3 opacity-30">
                          <CheckCircle2 className="h-12 w-12 text-primary" />
                          <p className="text-sm font-medium text-center px-8 italic">
                            The Remediation Agent has no pending plans. Your compliance state is fully synchronized.
                          </p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-4 border-t border-primary/5 bg-muted/10 text-[11px] text-muted-foreground italic flex items-center gap-2">
                <Clock className="h-3 w-3" />
                Last audit sweep: Just now
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="archive">
          <Card className="border-primary/10 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Scan className="h-5 w-5 text-primary" />
                <CardTitle>AI Gap Analysis & Archive</CardTitle>
              </div>
              <CardDescription>
                Compare archived legacy reports against current Halogate framework requirements to identify inherited controls and missing gaps.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AuditArchiveManager />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AlertTriangle className="fixed bottom-8 right-8 h-8 w-8 text-primary shadow-2xl animate-bounce cursor-pointer group hover:scale-110 transition-transform" />
    </div>
  );
}
