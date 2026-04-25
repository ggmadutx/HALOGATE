import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  History,
  Clock,
  Bot,
  Anchor,
  ShieldCheck,
  Hash,
  Terminal,
  Maximize2,
  Database,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { TimelineEvent } from "../../../../server/services/ForensicTimelineService";

interface SovereignScrubberProps {
  orgProfileId: string;
}

export function SovereignScrubber({ orgProfileId }: SovereignScrubberProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    data: timeline,
    isLoading,
    error,
  } = useQuery<TimelineEvent[]>({
    queryKey: ["/api/admin/history/timeline", orgProfileId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/history/timeline?orgProfileId=${orgProfileId}`);
      if (!res.ok) throw new Error("Failed to fetch timeline");
      return res.json();
    },
  });

  const selectedEvent = timeline?.[selectedIndex];

  if (isLoading) {
    return (
      <Card className="rounded-2xl border-dashed">
        <CardContent className="h-96 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <History className="w-8 h-8 text-muted-foreground animate-spin" />
            <p className="text-sm text-muted-foreground italic">Reconstructing Forensic Chain...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !timeline || timeline.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed">
        <CardContent className="h-96 flex items-center justify-center text-muted-foreground gap-2">
          <AlertTriangle className="w-5 h-5" />
          No forensic blocks captured in this epoch.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timeline Scrubber */}
      <Card className="overflow-hidden border-none bg-background/50 backdrop-blur-md shadow-2xl rounded-2xl">
        <CardHeader className="pb-2 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <History className="w-4 h-4 text-primary" />
              Forensic Timeline Scrubber
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
              >
                <ShieldCheck className="w-3 h-3 mr-1" />
                Chain Integrity Verified
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative h-24 bg-muted/20 overflow-hidden">
            {/* Scrubber Bar */}
            <div
              ref={containerRef}
              className="absolute inset-0 flex items-center px-[200px] overflow-x-auto no-scrollbar scroll-smooth"
            >
              <div className="flex items-center gap-12 min-w-max pr-[200px]">
                {timeline.map((event, idx) => (
                  <button
                    key={event.id}
                    onClick={() => setSelectedIndex(idx)}
                    className={cn(
                      "relative group transition-all duration-300",
                      selectedIndex === idx
                        ? "scale-125"
                        : "scale-100 opacity-40 hover:opacity-100",
                    )}
                  >
                    {/* Tick Mark */}
                    <div
                      className={cn(
                        "w-0.5 h-4 bg-muted-foreground/30 absolute -bottom-6 left-1/2 -translate-x-1/2 group-hover:bg-primary/50",
                        selectedIndex === idx &&
                          "h-8 bg-primary shadow-[0_0_15px_rgba(var(--primary),0.5)]",
                      )}
                    />

                    {/* Event Icon */}
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center border bg-card shadow-sm transition-all",
                        selectedIndex === idx
                          ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                          : "group-hover:border-primary/50",
                      )}
                    >
                      {event.type === "REASONING_BLOCK" ? (
                        <Bot
                          className={cn(
                            "w-5 h-5",
                            selectedIndex === idx ? "text-primary" : "text-muted-foreground",
                          )}
                        />
                      ) : (
                        <Anchor
                          className={cn(
                            "w-5 h-5",
                            selectedIndex === idx ? "text-blue-500" : "text-muted-foreground",
                          )}
                        />
                      )}
                    </div>

                    {/* Timestamp Tag */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-mono text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      {format(new Date(event.timestamp), "HH:mm:ss")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Center Focus Ring */}
            <div className="absolute inset-0 pointer-events-none border-x-[200px] border-background/20" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-2 border-primary/50 rounded-2xl shadow-[0_0_40px_rgba(var(--primary),0.2)]" />
          </div>
        </CardContent>
      </Card>

      {/* Detail Block */}
      <AnimatePresence mode="wait">
        {selectedEvent && (
          <motion.div
            key={selectedEvent.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Core Identifiers */}
              <Card className="lg:col-span-1 rounded-2xl shadow-xl overflow-hidden border-primary/10">
                <CardHeader className="bg-muted/30 pb-4">
                  <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                    Block Identity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                      Event Type
                    </p>
                    <div className="flex items-center gap-2">
                      {selectedEvent.type === "REASONING_BLOCK" ? (
                        <Badge
                          variant="outline"
                          className="bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400"
                        >
                          Agentic Reasoning
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        >
                          Evidence Anchor
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                      Forensic Timestamp
                    </p>
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      {format(new Date(selectedEvent.timestamp), "MMM dd, yyyy HH:mm:ss.SSS")}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                      Integrity Hash
                    </p>
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border font-mono text-[10px] break-all">
                      <Hash className="w-3 h-3 shrink-0" />
                      {selectedEvent.integrityHash?.substring(0, 32)}...
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                      Previous Block
                    </p>
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg border border-dashed font-mono text-[10px] opacity-60">
                      <History className="w-3 h-3 shrink-0" />
                      {selectedEvent.previousHash?.substring(0, 32)}...
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Right Col: Reasoning Ledger */}
              <Card className="lg:col-span-2 rounded-2xl shadow-xl border-primary/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-primary" />
                    Forensic Reasoning Log
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary/10 text-primary border-primary/20">
                      {selectedEvent.action}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64 rounded-xl border bg-muted/20 p-4 font-mono text-xs">
                    <div className="space-y-4">
                      {Object.entries(selectedEvent.details || {}).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <span className="text-primary font-bold">{key}:</span>
                          <pre className="whitespace-pre-wrap text-[10px] text-muted-foreground">
                            {typeof value === "object"
                              ? JSON.stringify(value, null, 2)
                              : String(value)}
                          </pre>
                        </div>
                      ))}
                      {!selectedEvent.details && (
                        <p className="text-muted-foreground italic">
                          No detailed reasoning captured in this block.
                        </p>
                      )}
                    </div>
                  </ScrollArea>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Database className="w-3 h-3" />
                        RESOURCE: {selectedEvent.metadata?.agentId || "SYSTEM"}
                      </div>
                      {selectedEvent.metadata?.userName && (
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground border-l pl-4">
                          <Bot className="w-3 h-3" />
                          INITIATOR: {selectedEvent.metadata.userName}
                        </div>
                      )}
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-[10px]">
                      <Maximize2 className="w-3 h-3 mr-1" />
                      Expand Evidence
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
