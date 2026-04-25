import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  CheckCircle,
  XCircle,
  SkipForward,
  HelpCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Send,
  Loader2,
  Timer,
  MessageSquare,
} from "lucide-react";

type FeedbackStatus = "pending" | "effective" | "ineffective" | "skipped" | "not_applicable";

interface SmartPathItem {
  id: number;
  title: string;
  priority: "quick_win" | "critical" | "standard" | "deferred";
  priorityOrder: number;
  estimatedHours: number | null;
  effortLevel: string | null;
  impactLevel: string | null;
  status: string | null;
  feedbackStatus?: FeedbackStatus;
  feedbackNotes?: string | null;
  actualEffortHours?: number | null;
}

interface SmartPathItemFeedbackProps {
  items: SmartPathItem[];
  planId: number;
  className?: string;
}

const feedbackStatusOptions: {
  value: FeedbackStatus;
  label: string;
  icon: typeof CheckCircle;
  description: string;
}[] = [
  {
    value: "effective",
    label: "Effective",
    icon: CheckCircle,
    description: "Remediation was successful",
  },
  {
    value: "ineffective",
    label: "Ineffective",
    icon: XCircle,
    description: "Remediation did not solve the issue",
  },
  {
    value: "skipped",
    label: "Skipped",
    icon: SkipForward,
    description: "Item was intentionally skipped",
  },
  {
    value: "not_applicable",
    label: "Not Applicable",
    icon: HelpCircle,
    description: "Item doesn't apply to our environment",
  },
];

const priorityConfig = {
  quick_win: {
    label: "Quick Win",
    className: "bg-green-500/10 text-green-600 dark:text-green-400",
  },
  critical: { label: "Critical", className: "bg-red-500/10 text-red-600 dark:text-red-400" },
  standard: { label: "Standard", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  deferred: { label: "Deferred", className: "bg-gray-500/10 text-gray-600 dark:text-gray-400" },
};

function ItemFeedbackForm({
  item,
  planId,
  onSuccess,
}: {
  item: SmartPathItem;
  planId: number;
  onSuccess?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>(
    item.feedbackStatus || "pending",
  );
  const [actualEffortHours, setActualEffortHours] = useState<string>(
    item.actualEffortHours?.toString() || "",
  );
  const [feedbackNotes, setFeedbackNotes] = useState(item.feedbackNotes || "");
  const { toast } = useToast();

  const submitFeedbackMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PATCH", `/api/smart-path/items/${item.id}/feedback`, {
        feedbackStatus,
        actualEffortHours: actualEffortHours ? parseInt(actualEffortHours, 10) : undefined,
        feedbackNotes: feedbackNotes || undefined,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Feedback Submitted",
        description: "Your feedback has been recorded successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/smart-path/plans", planId, "effectiveness"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/audit-ingestion/smart-paths"] });
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  const priorityInfo = priorityConfig[item.priority] || priorityConfig.standard;
  const hasExistingFeedback = item.feedbackStatus && item.feedbackStatus !== "pending";

  return (
    <div className="rounded-md border bg-muted/30" data-testid={`smart-path-item-${item.id}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div
            className="flex items-start gap-3 p-3 cursor-pointer hover-elevate w-full"
            data-testid={`button-expand-item-${item.id}`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className={`text-xs ${priorityInfo.className}`}>
                  {priorityInfo.label}
                </Badge>
                {item.estimatedHours && (
                  <Badge variant="outline" className="text-xs">
                    <Timer className="h-3 w-3 mr-1" />
                    {item.estimatedHours}h est.
                  </Badge>
                )}
                {hasExistingFeedback && (
                  <Badge variant="outline" className="text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Feedback submitted
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium mt-1.5 text-left">{item.title}</p>
            </div>
            <div className="shrink-0">
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-4 border-t pt-3">
            <div className="space-y-2">
              <Label htmlFor={`status-${item.id}`} className="text-sm font-medium">
                Feedback Status
              </Label>
              <Select
                value={feedbackStatus}
                onValueChange={(value) => setFeedbackStatus(value as FeedbackStatus)}
              >
                <SelectTrigger
                  id={`status-${item.id}`}
                  data-testid={`select-feedback-status-${item.id}`}
                >
                  <SelectValue placeholder="Select feedback status" />
                </SelectTrigger>
                <SelectContent>
                  {feedbackStatusOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        data-testid={`option-status-${option.value}-${item.id}`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {feedbackStatusOptions.find((o) => o.value === feedbackStatus)?.description}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`effort-${item.id}`} className="text-sm font-medium">
                Actual Effort (hours)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id={`effort-${item.id}`}
                  type="number"
                  min="0"
                  max="999"
                  placeholder={
                    item.estimatedHours ? `Estimated: ${item.estimatedHours}h` : "Enter hours"
                  }
                  value={actualEffortHours}
                  onChange={(e) => setActualEffortHours(e.target.value)}
                  className="w-32"
                  data-testid={`input-effort-hours-${item.id}`}
                />
                {item.estimatedHours && actualEffortHours && (
                  <span className="text-xs text-muted-foreground">
                    {parseInt(actualEffortHours) > item.estimatedHours
                      ? `+${parseInt(actualEffortHours) - item.estimatedHours}h over estimate`
                      : parseInt(actualEffortHours) < item.estimatedHours
                        ? `${item.estimatedHours - parseInt(actualEffortHours)}h under estimate`
                        : "On target"}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor={`notes-${item.id}`}
                className="text-sm font-medium flex items-center gap-1.5"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Notes (optional)
              </Label>
              <Textarea
                id={`notes-${item.id}`}
                placeholder="Add any notes about this remediation..."
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                rows={2}
                className="resize-none"
                data-testid={`textarea-notes-${item.id}`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                data-testid={`button-cancel-feedback-${item.id}`}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => submitFeedbackMutation.mutate()}
                disabled={submitFeedbackMutation.isPending || feedbackStatus === "pending"}
                data-testid={`button-submit-feedback-${item.id}`}
              >
                {submitFeedbackMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1.5" />
                    Submit Feedback
                  </>
                )}
              </Button>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function SmartPathItemFeedback({ items, planId, className }: SmartPathItemFeedbackProps) {
  const groupedItems = {
    quick_win: items.filter((i) => i.priority === "quick_win"),
    critical: items.filter((i) => i.priority === "critical"),
    standard: items.filter((i) => i.priority === "standard"),
    deferred: items.filter((i) => i.priority === "deferred"),
  };

  const itemsWithFeedback = items.filter(
    (i) => i.feedbackStatus && i.feedbackStatus !== "pending",
  ).length;

  return (
    <Card className={className} data-testid="card-smart-path-feedback">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Remediation Feedback
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            {itemsWithFeedback} / {items.length} reviewed
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Provide feedback on each remediation item to track effectiveness
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {groupedItems.critical.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Badge variant="destructive" className="text-xs">
                Critical
              </Badge>
              <span className="text-muted-foreground">{groupedItems.critical.length} items</span>
            </h4>
            <div className="space-y-2">
              {groupedItems.critical.map((item) => (
                <ItemFeedbackForm key={item.id} item={item} planId={planId} />
              ))}
            </div>
          </div>
        )}

        {groupedItems.quick_win.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Badge className="bg-green-600 text-xs">Quick Wins</Badge>
              <span className="text-muted-foreground">{groupedItems.quick_win.length} items</span>
            </h4>
            <div className="space-y-2">
              {groupedItems.quick_win.map((item) => (
                <ItemFeedbackForm key={item.id} item={item} planId={planId} />
              ))}
            </div>
          </div>
        )}

        {groupedItems.standard.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                Standard
              </Badge>
              <span className="text-muted-foreground">{groupedItems.standard.length} items</span>
            </h4>
            <div className="space-y-2">
              {groupedItems.standard.map((item) => (
                <ItemFeedbackForm key={item.id} item={item} planId={planId} />
              ))}
            </div>
          </div>
        )}

        {groupedItems.deferred.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                Deferred
              </Badge>
              <span className="text-muted-foreground">{groupedItems.deferred.length} items</span>
            </h4>
            <div className="space-y-2">
              {groupedItems.deferred.map((item) => (
                <ItemFeedbackForm key={item.id} item={item} planId={planId} />
              ))}
            </div>
          </div>
        )}

        {items.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No remediation items to review yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default SmartPathItemFeedback;
