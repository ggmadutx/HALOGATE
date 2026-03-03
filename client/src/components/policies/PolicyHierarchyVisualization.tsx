import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { HelpCircle, ChevronRight, FileText, Layers } from "lucide-react";

interface DocumentTypeStat {
  type: string;
  count: number;
}

interface TemplateStats {
  policies: {
    documentTypes: DocumentTypeStat[];
  };
}

interface PolicyHierarchyVisualizationProps {
  onLevelClick?: (level: string) => void;
  className?: string;
}

const HIERARCHY_LEVELS = [
  {
    id: "policy",
    label: "Policy",
    description: "High-level statements of organizational intent and principles",
    color: "bg-primary",
    textColor: "text-primary-foreground",
    width: "w-1/3",
  },
  {
    id: "standard",
    label: "Standard",
    description: "Mandatory requirements that support policies",
    color: "bg-primary/90",
    textColor: "text-primary-foreground",
    width: "w-1/2",
  },
  {
    id: "procedure",
    label: "Procedure",
    description: "Step-by-step instructions for implementing standards",
    color: "bg-primary/80",
    textColor: "text-primary-foreground",
    width: "w-2/3",
  },
  {
    id: "guideline",
    label: "Guideline",
    description: "Recommended best practices (advisory, not mandatory)",
    color: "bg-primary/70",
    textColor: "text-primary-foreground",
    width: "w-5/6",
  },
  {
    id: "work_instruction",
    label: "Work Instruction",
    description: "Detailed task-level instructions",
    color: "bg-primary/60",
    textColor: "text-primary-foreground",
    width: "w-full",
  },
];

export function PolicyHierarchyVisualization({ onLevelClick, className }: PolicyHierarchyVisualizationProps) {
  const { data: stats, isLoading } = useQuery<TemplateStats>({
    queryKey: ["/api/template-library/stats"],
  });

  const getCount = (type: string) => {
    return stats?.policies?.documentTypes?.find((s) => s.type === type)?.count || 0;
  };

  // If className includes border-0 or shadow-none, render without card wrapper (embedded mode)
  const isEmbedded = className?.includes("border-0") || className?.includes("shadow-none");

  if (isEmbedded) {
    return (
      <div className={cn("", className)} data-testid="policy-hierarchy-visualization">
        <div className="flex flex-col items-center space-y-2 py-2">
          <TooltipProvider>
            {HIERARCHY_LEVELS.map((level, index) => (
              <div
                key={level.id}
                className={cn(
                  "relative flex items-center justify-center transition-all duration-200 cursor-pointer group hover:scale-[1.02]",
                  level.width,
                  "h-10"
                )}
                onClick={() => onLevelClick?.(level.id)}
                data-testid={`hierarchy-level-${level.id}`}
              >
                <div 
                  className={cn(
                    "absolute inset-0 rounded-md shadow-sm border border-primary/20",
                    level.color
                  )}
                />
                
                <div className="relative z-10 flex items-center justify-between w-full px-3">
                  <div className="flex items-center gap-2">
                    <span className={cn("font-bold text-xs", level.textColor)}>
                      {level.label}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className={cn("h-3 w-3 opacity-70 cursor-help", level.textColor)} />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p>{level.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "bg-background/20 border-none backdrop-blur-sm font-mono text-xs",
                      level.textColor
                    )}
                  >
                    {isLoading ? "..." : getCount(level.id)}
                  </Badge>
                </div>

                {index < HIERARCHY_LEVELS.length - 1 && (
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-primary/20 z-0" />
                )}
              </div>
            ))}
          </TooltipProvider>
        </div>
      </div>
    );
  }

  return (
    <Card className={cn("overflow-hidden", className)} data-testid="policy-hierarchy-visualization">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          Document Hierarchy
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center space-y-2 py-4">
          <TooltipProvider>
            {HIERARCHY_LEVELS.map((level, index) => (
              <div
                key={level.id}
                className={cn(
                  "relative flex items-center justify-center transition-all duration-200 cursor-pointer group hover:scale-[1.02]",
                  level.width,
                  "h-12"
                )}
                onClick={() => onLevelClick?.(level.id)}
                data-testid={`hierarchy-level-${level.id}`}
              >
                {/* Level background with trapezoid-ish shape via clip-path if we wanted to be fancy, 
                    but standard narrowing widths works well for a pyramid look */}
                <div 
                  className={cn(
                    "absolute inset-0 rounded-md shadow-sm border border-primary/20",
                    level.color
                  )}
                />
                
                <div className="relative z-10 flex items-center justify-between w-full px-4">
                  <div className="flex items-center gap-2">
                    <span className={cn("font-bold text-sm", level.textColor)}>
                      {level.label}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className={cn("h-3.5 w-3.5 opacity-70 cursor-help", level.textColor)} />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p>{level.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "bg-background/20 border-none backdrop-blur-sm font-mono text-xs",
                      level.textColor
                    )}
                  >
                    {isLoading ? "..." : getCount(level.id)}
                  </Badge>
                </div>

                {/* Vertical connector line */}
                {index < HIERARCHY_LEVELS.length - 1 && (
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-primary/20 z-0" />
                )}
              </div>
            ))}
          </TooltipProvider>
        </div>
        
        <div className="mt-4 pt-4 border-t text-xs text-muted-foreground flex items-start gap-2 italic">
          <FileText className="h-4 w-4 shrink-0" />
          <p>
            The pyramid structure represents the relationship between high-level governance and granular operations.
            Higher levels provide direction for lower levels.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
