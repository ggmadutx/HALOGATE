import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeftRight, CheckCircle2, Ghost, ChevronRight, Sparkles, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ControlMapping {
  id: string;
  sourceFramework: string;
  sourceControl: string;
  sourceTitle: string;
  completedAt: string;
  ghostMappings: {
    targetFramework: string;
    targetControl: string;
    targetTitle: string;
    confidence: number;
    status: "ghost" | "confirmed" | "rejected";
  }[];
}

const MOCK_MAPPINGS: ControlMapping[] = [
  {
    id: "map-1",
    sourceFramework: "Kenya DPA",
    sourceControl: "KDPA-25",
    sourceTitle: "Data Protection Impact Assessment",
    completedAt: "2 hours ago",
    ghostMappings: [
      {
        targetFramework: "GDPR",
        targetControl: "Art. 35",
        targetTitle: "Data Protection Impact Assessment",
        confidence: 97,
        status: "ghost",
      },
      {
        targetFramework: "POPIA",
        targetControl: "§ 19",
        targetTitle: "Security Safeguards Assessment",
        confidence: 89,
        status: "ghost",
      },
      {
        targetFramework: "NDPA",
        targetControl: "Reg. 4.1(2)",
        targetTitle: "Privacy Impact Assessment",
        confidence: 85,
        status: "ghost",
      },
    ],
  },
  {
    id: "map-2",
    sourceFramework: "ISO 27001",
    sourceControl: "A.8.24",
    sourceTitle: "Use of Cryptography",
    completedAt: "1 day ago",
    ghostMappings: [
      {
        targetFramework: "GDPR",
        targetControl: "Art. 32(1)(a)",
        targetTitle: "Encryption of Personal Data",
        confidence: 94,
        status: "ghost",
      },
      {
        targetFramework: "DORA",
        targetControl: "Art. 9(2)",
        targetTitle: "ICT Security - Encryption",
        confidence: 91,
        status: "ghost",
      },
      {
        targetFramework: "MiCA",
        targetControl: "Art. 68",
        targetTitle: "CASP Security Requirements",
        confidence: 78,
        status: "ghost",
      },
    ],
  },
  {
    id: "map-3",
    sourceFramework: "DORA",
    sourceControl: "Art. 28",
    sourceTitle: "Third-Party ICT Risk Management",
    completedAt: "3 days ago",
    ghostMappings: [
      {
        targetFramework: "GDPR",
        targetControl: "Art. 28",
        targetTitle: "Processor Obligations",
        confidence: 92,
        status: "confirmed",
      },
      {
        targetFramework: "ISO 27001",
        targetControl: "A.5.19",
        targetTitle: "Supplier Information Security",
        confidence: 88,
        status: "confirmed",
      },
      {
        targetFramework: "POPIA",
        targetControl: "§ 21",
        targetTitle: "Security Measures by Operators",
        confidence: 82,
        status: "ghost",
      },
    ],
  },
];

function getConfidenceColor(confidence: number) {
  if (confidence >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (confidence >= 80) return "text-blue-600 dark:text-blue-400";
  return "text-amber-600 dark:text-amber-400";
}

export function AutoMappingCard() {
  const [mappings, setMappings] = useState(MOCK_MAPPINGS);
  const [expandedMapping, setExpandedMapping] = useState<string | null>(null);

  const totalGhosts = mappings.reduce(
    (sum, m) => sum + m.ghostMappings.filter((g) => g.status === "ghost").length,
    0,
  );
  const totalConfirmed = mappings.reduce(
    (sum, m) => sum + m.ghostMappings.filter((g) => g.status === "confirmed").length,
    0,
  );

  const handleConfirmAll = (mappingId: string) => {
    setMappings((prev) =>
      prev.map((m) => {
        if (m.id === mappingId) {
          return {
            ...m,
            ghostMappings: m.ghostMappings.map((g) => ({ ...g, status: "confirmed" as const })),
          };
        }
        return m;
      }),
    );
  };

  const handleConfirmSingle = (mappingId: string, targetFramework: string) => {
    setMappings((prev) =>
      prev.map((m) => {
        if (m.id === mappingId) {
          return {
            ...m,
            ghostMappings: m.ghostMappings.map((g) =>
              g.targetFramework === targetFramework ? { ...g, status: "confirmed" as const } : g,
            ),
          };
        }
        return m;
      }),
    );
  };

  return (
    <Card className="overflow-hidden rounded-2xl" data-testid="card-auto-mapping">
      <CardHeader className="pb-3 border-b bg-gradient-to-r from-cyan-50/50 to-teal-50/30 dark:from-cyan-950/20 dark:to-teal-950/10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            Auto-Mapping Engine
            <Badge variant="outline" className="text-[10px] font-normal ml-1">
              Semantic Inference
            </Badge>
            <Badge variant="secondary" className="text-[10px] font-normal ml-1 opacity-60">
              Demo Data
            </Badge>
          </CardTitle>
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Ghost className="w-3.5 h-3.5 text-violet-500" />
            <span className="font-semibold text-violet-600 dark:text-violet-400">
              {totalGhosts} ghost mappings
            </span>
            <span className="text-muted-foreground">awaiting review</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {totalConfirmed} confirmed
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-3">
        {mappings.map((mapping) => {
          const isExpanded = expandedMapping === mapping.id;
          const pendingGhosts = mapping.ghostMappings.filter((g) => g.status === "ghost").length;

          return (
            <div
              key={mapping.id}
              className={cn("rounded-xl border transition-all", isExpanded && "border-primary/30")}
              data-testid={`mapping-${mapping.id}`}
            >
              <div
                className="p-3 cursor-pointer hover:bg-muted/30 transition-colors rounded-t-xl"
                onClick={() => setExpandedMapping(isExpanded ? null : mapping.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-semibold">
                      {mapping.sourceFramework}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">
                      {mapping.sourceControl}
                    </span>
                    <span className="text-sm font-medium">{mapping.sourceTitle}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <div className="flex items-center gap-2">
                    {pendingGhosts > 0 && (
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800"
                      >
                        <Ghost className="w-2.5 h-2.5 mr-1" />
                        {pendingGhosts} ghost{pendingGhosts > 1 ? "s" : ""}
                      </Badge>
                    )}
                    <ChevronRight
                      className={cn(
                        "w-4 h-4 transition-transform text-muted-foreground",
                        isExpanded && "rotate-90",
                      )}
                    />
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Completed {mapping.completedAt}
                </p>
              </div>

              {isExpanded && (
                <div className="border-t px-3 pb-3 pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      Semantically matched controls across frameworks
                    </p>
                    {pendingGhosts > 0 && (
                      <Button
                        size="sm"
                        variant="default"
                        className="h-6 text-[10px] px-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmAll(mapping.id);
                        }}
                        data-testid={`button-confirm-all-${mapping.id}`}
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Confirm All ({pendingGhosts})
                      </Button>
                    )}
                  </div>
                  {mapping.ghostMappings.map((ghost) => (
                    <div
                      key={ghost.targetFramework}
                      className={cn(
                        "flex items-center justify-between p-2.5 rounded-lg border",
                        ghost.status === "ghost"
                          ? "border-dashed border-violet-300 dark:border-violet-700 bg-violet-50/30 dark:bg-violet-950/10"
                          : "border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/10",
                      )}
                      data-testid={`ghost-${mapping.id}-${ghost.targetFramework.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <div className="flex items-center gap-2">
                        {ghost.status === "ghost" ? (
                          <Ghost className="w-4 h-4 text-violet-400" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        )}
                        <Badge variant="outline" className="text-[10px]">
                          {ghost.targetFramework}
                        </Badge>
                        <span className="text-xs font-mono text-muted-foreground">
                          {ghost.targetControl}
                        </span>
                        <span className="text-xs">{ghost.targetTitle}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-[10px] font-semibold",
                            getConfidenceColor(ghost.confidence),
                          )}
                        >
                          {ghost.confidence}% match
                        </span>
                        {ghost.status === "ghost" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-5 text-[10px] px-1.5"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmSingle(mapping.id, ghost.targetFramework);
                            }}
                            data-testid={`button-confirm-${mapping.id}-${ghost.targetFramework.toLowerCase()}`}
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
