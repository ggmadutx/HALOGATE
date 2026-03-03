import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, Circle, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

export interface QuickStartTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  url?: string;
  estimatedMinutes?: number;
}

interface QuickStartChecklistProps {
  industry: string;
  tasks: QuickStartTask[];
  onToggleTask: (taskId: string) => void;
  onViewFullChecklist?: () => void;
}

// Industry-specific task templates
export const INDUSTRY_TASKS: Record<string, QuickStartTask[]> = {
  "crypto-exchange": [
    {
      id: "travel-rule",
      title: "Set up Travel Rule integration",
      description: "Configure FATF Travel Rule compliance for cross-border transfers",
      completed: false,
      url: "/travel-rule",
      estimatedMinutes: 30,
    },
    {
      id: "mica-assessment",
      title: "Complete MiCA readiness assessment",
      description: "Evaluate MiCA compliance gaps and requirements",
      completed: false,
      url: "/mica-dora",
      estimatedMinutes: 45,
    },
    {
      id: "dsar-workflow",
      title: "Configure DSAR workflow",
      description: "Set up data subject request handling process",
      completed: false,
      url: "/dsar",
      estimatedMinutes: 20,
    },
    {
      id: "audit-uploads",
      title: "Upload smart contract audits",
      description: "Add security audit reports to evidence library",
      completed: false,
      url: "/evidence-library",
      estimatedMinutes: 15,
    },
  ],
  "defi-protocol": [
    {
      id: "smart-contract-audit",
      title: "Submit smart contract for audit",
      description: "Upload contracts for security review",
      completed: false,
      url: "/smart-contract-audit",
      estimatedMinutes: 25,
    },
    {
      id: "governance-setup",
      title: "Configure DAO governance",
      description: "Set up voting and proposal mechanisms",
      completed: false,
      url: "/dao-governance",
      estimatedMinutes: 40,
    },
    {
      id: "defi-compliance",
      title: "Complete DeFi compliance review",
      description: "Review protocol compliance requirements",
      completed: false,
      url: "/defi-compliance",
      estimatedMinutes: 35,
    },
    {
      id: "incident-response",
      title: "Set up incident response plan",
      description: "Configure breach notification workflow",
      completed: false,
      url: "/incident-hub",
      estimatedMinutes: 30,
    },
  ],
  saas: [
    {
      id: "data-inventory",
      title: "Complete data inventory",
      description: "Map all personal data flows and systems",
      completed: false,
      url: "/data-inventory",
      estimatedMinutes: 60,
    },
    {
      id: "privacy-policies",
      title: "Generate privacy policies",
      description: "Create GDPR/CCPA compliant policies",
      completed: false,
      url: "/policy-workspace",
      estimatedMinutes: 45,
    },
    {
      id: "consent-management",
      title: "Set up consent management",
      description: "Configure cookie consent and preferences",
      completed: false,
      url: "/consent-hub",
      estimatedMinutes: 30,
    },
    {
      id: "vendor-assessment",
      title: "Assess third-party vendors",
      description: "Review vendor compliance and data access",
      completed: false,
      url: "/vendor-management?tab=third-party",
      estimatedMinutes: 50,
    },
  ],
  default: [
    {
      id: "data-inventory",
      title: "Complete data inventory",
      description: "Map personal data and systems",
      completed: false,
      url: "/data-inventory",
      estimatedMinutes: 45,
    },
    {
      id: "dsar-workflow",
      title: "Configure DSAR workflow",
      description: "Set up data subject request process",
      completed: false,
      url: "/dsar",
      estimatedMinutes: 20,
    },
    {
      id: "privacy-policies",
      title: "Create privacy policies",
      description: "Generate compliant privacy documentation",
      completed: false,
      url: "/policy-workspace",
      estimatedMinutes: 40,
    },
    {
      id: "controls-review",
      title: "Review compliance controls",
      description: "Assess framework requirements",
      completed: false,
      url: "/enterprise-controls",
      estimatedMinutes: 35,
    },
  ],
};

export function QuickStartChecklist({
  industry,
  tasks,
  onToggleTask,
  onViewFullChecklist,
}: QuickStartChecklistProps) {
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const industryTitle = industry
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <Card className="border-blue-500/20 bg-blue-500/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-base">
              Quick Start for {industryTitle}
            </CardTitle>
          </div>
          {completedCount > 0 && (
            <Badge
              variant="secondary"
              className="bg-blue-500/10 text-blue-500 border-blue-500/20"
            >
              {completedCount}/{totalCount} complete
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Essential tasks for your first 30 days
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg border transition-all",
                task.completed
                  ? "bg-muted/50 border-border opacity-75"
                  : "bg-background border-border hover:border-primary/50 hover:bg-accent/50"
              )}
            >
              <Checkbox
                id={task.id}
                checked={task.completed}
                onCheckedChange={() => onToggleTask(task.id)}
                className="mt-0.5"
              />

              <div className="flex-1 min-w-0 space-y-1">
                <label
                  htmlFor={task.id}
                  className={cn(
                    "text-sm font-medium leading-none cursor-pointer",
                    task.completed && "line-through text-muted-foreground"
                  )}
                >
                  {task.title}
                </label>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {task.description}
                </p>
                {task.estimatedMinutes && !task.completed && (
                  <p className="text-xs text-muted-foreground">
                    ~{task.estimatedMinutes} minutes
                  </p>
                )}
              </div>

              {task.url && !task.completed && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 shrink-0"
                  aria-label={`Go to ${task.title}`}
                >
                  <Link href={task.url}>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}

              {task.completed && (
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
              )}
            </div>
          ))}
        </div>

        {onViewFullChecklist && (
          <Button
            variant="outline"
            size="sm"
            onClick={onViewFullChecklist}
            className="w-full gap-2"
          >
            View Full Checklist
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}

        {completedCount === totalCount && totalCount > 0 && (
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-center">
            <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              🎉 Quick start complete! You're all set.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
