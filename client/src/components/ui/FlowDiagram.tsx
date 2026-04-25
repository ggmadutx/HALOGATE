import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface FlowNode {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  status?: "active" | "completed" | "pending" | "warning" | "error";
  count?: number;
  onClick?: () => void;
}

interface FlowDiagramProps {
  title?: string;
  description?: string;
  nodes: FlowNode[];
  orientation?: "horizontal" | "vertical";
  className?: string;
  showCounts?: boolean;
}

const statusColors = {
  active: "bg-blue-500 dark:bg-blue-600",
  completed: "bg-green-500 dark:bg-green-600",
  pending: "bg-amber-500 dark:bg-amber-600",
  warning: "bg-orange-500 dark:bg-orange-600",
  error: "bg-red-500 dark:bg-red-600",
};

const statusBorderColors = {
  active: "border-blue-500 dark:border-blue-400",
  completed: "border-green-500 dark:border-green-400",
  pending: "border-amber-500 dark:border-amber-400",
  warning: "border-orange-500 dark:border-orange-400",
  error: "border-red-500 dark:border-red-400",
};

export function FlowDiagram({
  title,
  description,
  nodes,
  orientation = "horizontal",
  className,
  showCounts = true,
}: FlowDiagramProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const isHorizontal = orientation === "horizontal";

  return (
    <Card className={className}>
      {(title || description) && (
        <CardHeader className="pb-2">
          {title && <CardTitle className="text-base">{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>
        <div
          className={cn(
            "flex items-center gap-2",
            isHorizontal ? "flex-row flex-wrap justify-center" : "flex-col",
          )}
        >
          {nodes.map((node, index) => (
            <div
              key={node.id}
              className={cn("flex items-center", isHorizontal ? "flex-row" : "flex-col")}
            >
              <div
                className={cn(
                  "relative flex flex-col items-center p-3 rounded-lg border-2 transition-all duration-200 min-w-[100px]",
                  node.onClick && "cursor-pointer",
                  hoveredNode === node.id && "scale-105 shadow-md",
                  node.status ? statusBorderColors[node.status] : "border-border",
                  node.onClick && "hover-elevate",
                )}
                onClick={node.onClick}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                data-testid={`flow-node-${node.id}`}
              >
                {node.status && (
                  <div
                    className={cn(
                      "absolute -top-1 -right-1 w-3 h-3 rounded-full",
                      statusColors[node.status],
                    )}
                  />
                )}
                {node.icon && <div className="mb-1 text-muted-foreground">{node.icon}</div>}
                <span className="text-sm font-medium text-center">{node.label}</span>
                {showCounts && node.count !== undefined && (
                  <Badge variant="secondary" className="mt-1 text-xs">
                    {node.count}
                  </Badge>
                )}
                {hoveredNode === node.id && node.description && (
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-10 p-2 bg-popover border rounded-md shadow-md text-xs max-w-[200px] text-center">
                    {node.description}
                  </div>
                )}
              </div>
              {index < nodes.length - 1 && (
                <div
                  className={cn(
                    "flex items-center justify-center text-muted-foreground",
                    isHorizontal ? "px-1" : "py-1",
                  )}
                >
                  {isHorizontal ? (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  ) : (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface ProcessPipelineProps {
  title?: string;
  description?: string;
  steps: {
    id: string;
    label: string;
    icon?: React.ReactNode;
    color?: string;
    description?: string;
  }[];
  className?: string;
}

export function ProcessPipeline({ title, description, steps, className }: ProcessPipelineProps) {
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);

  return (
    <Card className={className}>
      {(title || description) && (
        <CardHeader className="pb-2">
          {title && <CardTitle className="text-base">{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>
        <div className="flex items-center justify-between overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1 min-w-0">
              <div
                className={cn(
                  "relative flex flex-col items-center p-3 rounded-lg transition-all duration-200 flex-shrink-0",
                  hoveredStep === step.id && "scale-105",
                )}
                onMouseEnter={() => setHoveredStep(step.id)}
                onMouseLeave={() => setHoveredStep(null)}
                data-testid={`pipeline-step-${step.id}`}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-white mb-2",
                    step.color || "bg-primary",
                  )}
                >
                  {step.icon}
                </div>
                <span className="text-xs font-medium text-center max-w-[80px]">{step.label}</span>
                {hoveredStep === step.id && step.description && (
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-10 p-2 bg-popover border rounded-md shadow-md text-xs max-w-[180px] text-center">
                    {step.description}
                  </div>
                )}
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 bg-border mx-1 min-w-[20px]" />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface EscalationFlowProps {
  title?: string;
  description?: string;
  levels: {
    id: string;
    label: string;
    severity: string;
    responseTime: string;
    escalateTo: string[];
    color: string;
    icon?: React.ReactNode;
  }[];
  className?: string;
  onLevelClick?: (levelId: string) => void;
}

export function EscalationFlow({
  title,
  description,
  levels,
  className,
  onLevelClick,
}: EscalationFlowProps) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  return (
    <Card className={className}>
      {(title || description) && (
        <CardHeader className="pb-2">
          {title && <CardTitle className="text-base">{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-3">
          {levels.map((level, index) => (
            <div
              key={level.id}
              className={cn(
                "relative p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer",
                selectedLevel === level.id
                  ? "border-primary shadow-md"
                  : "border-border hover:border-primary/50",
              )}
              onClick={() => {
                setSelectedLevel(level.id);
                onLevelClick?.(level.id);
              }}
              data-testid={`escalation-level-${level.id}`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0",
                    level.color,
                  )}
                >
                  {level.icon || <span className="font-bold">{index + 1}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{level.label}</span>
                    <Badge variant="outline" className="text-xs">
                      {level.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Response: {level.responseTime}
                  </p>
                  <div className="flex items-center gap-1 mt-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Escalate to:</span>
                    {level.escalateTo.map((person) => (
                      <Badge key={person} variant="secondary" className="text-xs">
                        {person}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              {index < levels.length - 1 && (
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10">
                  <svg
                    width="24"
                    height="12"
                    viewBox="0 0 24 12"
                    fill="none"
                    className="text-muted-foreground"
                  >
                    <path d="M12 0v12M6 6l6 6 6-6" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface WorkflowStatusProps {
  title?: string;
  stages: {
    id: string;
    label: string;
    status: "completed" | "current" | "upcoming";
    description?: string;
  }[];
  className?: string;
}

export function WorkflowStatus({ title, stages, className }: WorkflowStatusProps) {
  return (
    <Card className={className}>
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="flex items-center justify-between">
          {stages.map((stage, index) => (
            <div key={stage.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2",
                    stage.status === "completed" && "bg-green-500 border-green-500 text-white",
                    stage.status === "current" &&
                      "bg-primary border-primary text-primary-foreground",
                    stage.status === "upcoming" &&
                      "bg-muted border-muted-foreground/30 text-muted-foreground",
                  )}
                  data-testid={`workflow-stage-${stage.id}`}
                >
                  {stage.status === "completed" ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs mt-1 text-center max-w-[60px]",
                    stage.status === "current" && "font-medium",
                    stage.status === "upcoming" && "text-muted-foreground",
                  )}
                >
                  {stage.label}
                </span>
              </div>
              {index < stages.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-2",
                    stage.status === "completed" ? "bg-green-500" : "bg-border",
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
