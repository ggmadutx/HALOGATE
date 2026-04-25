import { useState } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Lightbulb,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  BookOpen,
  Users,
  Database,
  Lock,
} from "lucide-react";

interface Suggestion {
  id: string;
  title: string;
  description: string;
  type: "tip" | "action" | "warning" | "info";
  priority: "high" | "medium" | "low";
  actionLabel?: string;
  actionPath?: string;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
}

const PAGE_SUGGESTIONS: Record<string, Suggestion[]> = {
  "/dashboard": [
    {
      id: "dash-1",
      title: "Review pending DSARs",
      description: "You have active data subject requests that may require attention.",
      type: "action",
      priority: "high",
      actionLabel: "View DSARs",
      actionPath: "/dsar",
    },
    {
      id: "dash-2",
      title: "Schedule policy review",
      description: "Regular policy reviews help maintain compliance posture.",
      type: "tip",
      priority: "medium",
    },
    {
      id: "dash-3",
      title: "Complete training modules",
      description: "Keep your team up-to-date with the latest privacy regulations.",
      type: "info",
      priority: "low",
      actionLabel: "Start Training",
      actionPath: "/training",
    },
  ],
  "/policies": [
    {
      id: "pol-1",
      title: "Policy gap detected",
      description: "Run gap analysis to identify missing policies for your regulatory scope.",
      type: "warning",
      priority: "high",
      actionLabel: "Analyze Gaps",
      actionPath: "/ai-assistant",
    },
    {
      id: "pol-2",
      title: "Review expired policies",
      description: "Some policies may be due for their annual review cycle.",
      type: "action",
      priority: "medium",
    },
    {
      id: "pol-3",
      title: "Add version control",
      description: "Track policy changes with proper versioning for audit trails.",
      type: "tip",
      priority: "low",
    },
  ],
  "/data-inventory": [
    {
      id: "data-1",
      title: "Classify sensitive data",
      description: "Ensure all data assets are properly classified for GDPR compliance.",
      type: "action",
      priority: "high",
    },
    {
      id: "data-2",
      title: "Review retention periods",
      description: "Verify retention periods align with regulatory requirements.",
      type: "tip",
      priority: "medium",
    },
  ],
  "/dsar": [
    {
      id: "dsar-1",
      title: "SLA deadline approaching",
      description: "Some requests are nearing their response deadline.",
      type: "warning",
      priority: "high",
    },
    {
      id: "dsar-2",
      title: "Use response templates",
      description: "Save time with pre-approved DSAR response templates.",
      type: "tip",
      priority: "medium",
      actionLabel: "View Templates",
      actionPath: "/dsar",
    },
  ],
  "/ai-assistant": [
    {
      id: "ai-1",
      title: "Try gap analysis",
      description: "Use AI-powered gap analysis to identify compliance blind spots.",
      type: "info",
      priority: "high",
    },
    {
      id: "ai-2",
      title: "Ask about regulations",
      description: "Get instant answers about GDPR, CCPA, MiCA, and more.",
      type: "tip",
      priority: "medium",
    },
  ],
};

const QUICK_ACTIONS: QuickAction[] = [
  { id: "qa-1", label: "New DSAR", icon: FileText, path: "/dsar" },
  { id: "qa-2", label: "Add Policy", icon: Shield, path: "/policies" },
  { id: "qa-3", label: "Data Inventory", icon: Database, path: "/data-inventory" },
  { id: "qa-4", label: "Training", icon: BookOpen, path: "/training" },
];

const COMPLIANCE_TIPS = [
  "Document all data processing activities for ROPA compliance.",
  "Conduct DPIAs for high-risk processing operations.",
  "Implement data minimization principles in all systems.",
  "Maintain vendor due diligence records for audits.",
  "Test incident response procedures quarterly.",
];

interface ContextualSuggestionsProps {
  className?: string;
  compact?: boolean;
}

export function ContextualSuggestions({
  className = "",
  compact = false,
}: ContextualSuggestionsProps) {
  const [location, setLocation] = useLocation();
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const currentPath = location.split("?")[0];
  const suggestions = PAGE_SUGGESTIONS[currentPath] || PAGE_SUGGESTIONS["/dashboard"] || [];
  const activeSuggestions = suggestions.filter((s) => !dismissedIds.has(s.id));
  const randomTip = COMPLIANCE_TIPS[Math.floor(Math.random() * COMPLIANCE_TIPS.length)];

  const getTypeIcon = (type: Suggestion["type"]) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "action":
        return <CheckCircle className="h-4 w-4 text-primary" />;
      case "tip":
        return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      default:
        return <Lightbulb className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPriorityBadge = (priority: Suggestion["priority"]) => {
    const variants: Record<string, string> = {
      high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
    };
    return (
      <Badge variant="secondary" className={`text-xs ${variants[priority]}`}>
        {priority}
      </Badge>
    );
  };

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => {
      const newSet = new Set(Array.from(prev));
      newSet.add(id);
      return newSet;
    });
  };

  if (compact) {
    return (
      <div className={`space-y-2 ${className}`} data-testid="contextual-suggestions-compact">
        {activeSuggestions.slice(0, 2).map((suggestion) => (
          <div
            key={suggestion.id}
            className="flex items-start gap-2 p-2 rounded-md bg-muted/50"
            data-testid={`suggestion-${suggestion.id}`}
          >
            {getTypeIcon(suggestion.type)}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{suggestion.title}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card className={`flex flex-col ${className}`} data-testid="contextual-suggestions">
      <div className="p-4 border-b flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-primary" />
        <h2 className="font-semibold">AI Suggestions</h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {activeSuggestions.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Context-Aware Suggestions
              </h3>
              {activeSuggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="p-3 rounded-md border bg-card"
                  data-testid={`suggestion-${suggestion.id}`}
                >
                  <div className="flex items-start gap-2 mb-2">
                    {getTypeIcon(suggestion.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">{suggestion.title}</span>
                        {getPriorityBadge(suggestion.priority)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{suggestion.description}</p>
                    </div>
                  </div>
                  {suggestion.actionLabel && suggestion.actionPath && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => setLocation(suggestion.actionPath!)}
                      data-testid={`suggestion-action-${suggestion.id}`}
                    >
                      {suggestion.actionLabel}
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((action) => (
                <Button
                  key={action.id}
                  variant="outline"
                  size="sm"
                  className="justify-start gap-2"
                  onClick={() => setLocation(action.path)}
                  data-testid={`quick-action-${action.id}`}
                >
                  <action.icon className="h-4 w-4" />
                  {action.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Compliance Tip
            </h3>
            <div className="p-3 rounded-md bg-primary/5 border border-primary/10">
              <div className="flex gap-2">
                <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">{randomTip}</p>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
}
