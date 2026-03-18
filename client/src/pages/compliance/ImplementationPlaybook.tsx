import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Play, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  History,
  Loader2,
  Target,
  Calendar,
  Users,
  MapPin,
  Rocket,
  Shield,
  Eye,
  Plus,
  ChevronDown,
  Siren,
  BarChart3,
  Briefcase,
  UserCog,
  FileCode
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PlaybookScenario, PlaybookPhase, PlaybookMilestone, PlaybookActionItem} from "@shared/schema";
import {
  type CompletionStatus,
  type ControlPriority,
  getCompletionBadgeVariant,
  getControlPriorityBadgeVariant,
  getCompletionLabel,
  getControlPriorityLabel,
} from "@shared/status-enums";

type StatusType = CompletionStatus;

// Status icon map for playbook items
const statusIconMap: Record<string, typeof Circle> = {
  not_started: Circle,
  in_progress: Clock,
  completed: CheckCircle2,
  blocked: AlertTriangle,
  verified: CheckCircle2,
  cancelled: Circle,
};

function StatusBadge({ status }: { status: StatusType }) {
  const Icon = statusIconMap[status] || Circle;
  const variant = getCompletionBadgeVariant(status);
  const label = getCompletionLabel(status);
  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

function ScenarioCard({ scenario, onSelect }: { scenario: PlaybookScenario; onSelect: () => void }) {
  const completedPhases = 0;
  const totalPhases = 3;
  
  return (
    <Card className="hover-elevate cursor-pointer" onClick={onSelect} data-testid={`card-scenario-${scenario.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-lg">{scenario.name}</CardTitle>
            <CardDescription className="mt-1 line-clamp-2">{scenario.description}</CardDescription>
          </div>
          <StatusBadge status={scenario.status as StatusType} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Target className="h-4 w-4" />
            <span>{scenario.companyType}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{scenario.userCount?.toLocaleString()} users</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{scenario.durationMonths} months</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{scenario.targetMarkets?.join(", ")}</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{scenario.progressPercent}%</span>
          </div>
          <Progress value={scenario.progressPercent || 0} className="h-2" />
        </div>

        <Button className="w-full gap-2" data-testid={`button-view-scenario-${scenario.id}`} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          View Playbook
          <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

function PhaseAccordion({ 
  phase, 
  isExpanded,
  onToggle 
}: { 
  phase: PlaybookPhase; 
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { data: milestones, isLoading } = useQuery<PlaybookMilestone[]>({
    queryKey: ["/api/playbook/phases", phase.id, "milestones"],
    queryFn: () => fetch(`/api/playbook/phases/${phase.id}/milestones`).then(r => r.json()),
    enabled: isExpanded,
  });

  const completedMilestones = milestones?.filter(m => m.status === "completed").length || 0;
  const totalMilestones = milestones?.length || 0;

  return (
    <AccordionItem value={phase.id} className="border rounded-md mb-2 px-4">
      <AccordionTrigger className="hover:no-underline py-4" onClick={onToggle} data-testid={`accordion-phase-${phase.id}`}>
        <div className="flex items-center gap-4 flex-1">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
            {phase.orderIndex}
          </div>
          <div className="flex-1 text-left">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{phase.name}</span>
              {phase.codename && (
                <Badge variant="outline" className="text-xs">{phase.codename}</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{phase.focus}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Months {phase.monthStart}-{phase.monthEnd}
            </span>
            <StatusBadge status={phase.status as StatusType} />
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="space-y-4 pl-14">
          <p className="text-sm text-muted-foreground">{phase.description}</p>
          
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : milestones && milestones.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Milestones ({completedMilestones}/{totalMilestones})</span>
                <Progress value={totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0} className="w-32 h-2" />
              </div>
              {milestones.map((milestone) => (
                <MilestoneCard key={milestone.id} milestone={milestone} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No milestones defined for this phase.</p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

function MilestoneCard({ milestone }: { milestone: PlaybookMilestone }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { data: actionItems, isLoading } = useQuery<PlaybookActionItem[]>({
    queryKey: ["/api/playbook/milestones", milestone.id, "action-items"],
    queryFn: () => fetch(`/api/playbook/milestones/${milestone.id}/action-items`).then(r => r.json()),
    enabled: isExpanded,
  });

  const completedItems = actionItems?.filter(i => i.status === "completed").length || 0;
  const totalItems = actionItems?.length || 0;

  return (
    <Card className="border-l-4 border-l-primary/50" data-testid={`card-milestone-${milestone.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base flex items-center gap-2">
              {milestone.name}
              {milestone.linkedFeature && (
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1" asChild>
                  <a href={`/${milestone.linkedFeature}`}>
                    <ExternalLink className="h-3 w-3" />
                    Open Tool
                  </a>
                </Button>
              )}
            </CardTitle>
            <CardDescription className="mt-1">{milestone.description}</CardDescription>
          </div>
          <StatusBadge status={milestone.status as StatusType} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {milestone.expectedOutcome && (
          <div className="p-3 bg-muted/50 rounded-md">
            <p className="text-xs font-medium text-muted-foreground mb-1">Expected Outcome</p>
            <p className="text-sm">{milestone.expectedOutcome}</p>
          </div>
        )}
        
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full gap-2"
          onClick={() => setIsExpanded(!isExpanded)}
          data-testid={`button-expand-milestone-${milestone.id}`}
        >
          {isExpanded ? "Hide" : "Show"} Action Items
          {totalItems > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {completedItems}/{totalItems}
            </Badge>
          )}
        </Button>

        {isExpanded && (
          <div className="space-y-2 pt-2">
            {isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : actionItems && actionItems.length > 0 ? (
              actionItems.map((item) => (
                <ActionItemRow key={item.id} item={item} />
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-2">No action items defined.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ActionItemRow({ item }: { item: PlaybookActionItem }) {
  const [showInstructions, setShowInstructions] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [evidence, setEvidence] = useState("");
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: async (data: { status: string; evidence?: string; changeReason?: string }) => {
      return apiRequest("PATCH", `/api/playbook/action-items/${item.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/playbook/milestones", item.milestoneId, "action-items"] });
      toast({ title: "Action item updated", description: "Your progress has been saved." });
      setShowCompleteDialog(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update action item", variant: "destructive" });
    },
  });

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === "completed") {
      setShowCompleteDialog(true);
    } else {
      updateMutation.mutate({ status: newStatus, changeReason: `Status changed to ${newStatus}` });
    }
  };

  const handleComplete = () => {
    updateMutation.mutate({ 
      status: "completed", 
      evidence: evidence || undefined,
      changeReason: "Task completed" 
    });
  };

  const StatusIcon = statusIconMap[item.status as StatusType] || Circle;

  return (
    <>
      <div className="flex items-start gap-3 p-3 rounded-md border bg-card" data-testid={`action-item-${item.id}`}>
        <button 
          onClick={() => handleStatusChange(item.status === "completed" ? "not_started" : "completed")}
          className="mt-0.5"
          data-testid={`button-toggle-action-${item.id}`}
        >
          <StatusIcon className={`h-5 w-5 ${
            item.status === "completed" ? "text-green-500" : 
            item.status === "in_progress" ? "text-blue-500" : 
            item.status === "blocked" ? "text-red-500" : 
            "text-muted-foreground"
          }`} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-medium ${item.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
              {item.title}
            </span>
            <Badge variant={getControlPriorityBadgeVariant((item.priority as ControlPriority) || "medium")}>
              {getControlPriorityLabel((item.priority as ControlPriority) || "medium")}
            </Badge>
            {item.estimatedHours && (
              <span className="text-xs text-muted-foreground">{item.estimatedHours}h</span>
            )}
          </div>
          {item.description && (
            <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
          )}
          {item.instructions && (
            <button 
              className="text-xs text-primary hover:underline"
              onClick={() => setShowInstructions(!showInstructions)}
            >
              {showInstructions ? "Hide" : "Show"} instructions
            </button>
          )}
          {showInstructions && item.instructions && (
            <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
              {item.instructions}
            </div>
          )}
          {item.evidence && (
            <div className="mt-2 p-2 bg-green-500/10 rounded text-sm">
              <span className="font-medium text-green-600 dark:text-green-400">Evidence: </span>
              {item.evidence}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {item.status !== "in_progress" && item.status !== "completed" && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => handleStatusChange("in_progress")}
              disabled={updateMutation.isPending}
              data-testid={`button-start-action-${item.id}`}
            >
              <Play className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Action Item</DialogTitle>
            <DialogDescription>
              Provide evidence or notes about completing this task for audit purposes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Task</label>
              <p className="text-sm text-muted-foreground">{item.title}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Evidence / Notes (optional)</label>
              <Textarea
                placeholder="Describe what was done, any relevant links or screenshots..."
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                className="mt-1"
                data-testid="textarea-evidence"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCompleteDialog(false)}>Cancel</Button>
            <Button onClick={handleComplete} disabled={updateMutation.isPending} data-testid="button-confirm-complete">
              {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Mark Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ScenarioDetail({ 
  scenario, 
  onBack 
}: { 
  scenario: PlaybookScenario & { phases?: PlaybookPhase[] }; 
  onBack: () => void;
}) {
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null);
  const { toast } = useToast();

  const startMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", `/api/playbook/scenarios/${scenario.id}`, { 
        status: "in_progress",
        changeReason: "Started implementation playbook" 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/playbook/scenarios"] });
      toast({ title: "Playbook Started", description: "Your implementation journey has begun!" });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} data-testid="button-back">
          <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
          Back to Scenarios
        </Button>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-scenario-title">{scenario.name}</h1>
          <p className="text-muted-foreground mt-1">{scenario.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={scenario.status as StatusType} />
          {scenario.status === "not_started" && (
            <Button onClick={() => startMutation.mutate()} disabled={startMutation.isPending} data-testid="button-start-playbook">
              {startMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />}
              Start Playbook
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company Type</p>
                <p className="font-semibold">{scenario.companyType}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">User Base</p>
                <p className="font-semibold">{scenario.userCount?.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="font-semibold">{scenario.durationMonths} months</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Markets</p>
                <p className="font-semibold">{scenario.targetMarkets?.join(", ")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {scenario.currentChallenges && scenario.currentChallenges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Current Challenges to Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {scenario.currentChallenges.map((challenge, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2" />
                  <span className="text-sm">{challenge}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Implementation Phases
        </h2>
        <Accordion type="single" collapsible value={expandedPhase || undefined}>
          {scenario.phases?.map((phase) => (
            <PhaseAccordion 
              key={phase.id} 
              phase={phase} 
              isExpanded={expandedPhase === phase.id}
              onToggle={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
            />
          ))}
        </Accordion>
      </div>
    </div>
  );
}

export default function ImplementationPlaybook() {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: scenarios, isLoading } = useQuery<PlaybookScenario[]>({
    queryKey: ["/api/playbook/scenarios"],
  });

  const { data: selectedScenario, isLoading: isLoadingScenario } = useQuery<PlaybookScenario & { phases: PlaybookPhase[] }>({
    queryKey: ["/api/playbook/scenarios", selectedScenarioId],
    enabled: !!selectedScenarioId,
  });

  const [isSeeding, setIsSeeding] = useState(false);

  const seedScenario = async (endpoint: string, name: string) => {
    setIsSeeding(true);
    try {
      await apiRequest("POST", endpoint, {});
      queryClient.invalidateQueries({ queryKey: ["/api/playbook/scenarios"] });
      toast({ title: "Scenario Created", description: `${name} playbook is ready!` });
    } catch {
      toast({ title: "Error", description: "Failed to seed scenario", variant: "destructive" });
    } finally {
      setIsSeeding(false);
    }
  };

  const playbooks = [
    { endpoint: "/api/playbook/seed/chainlinkage", name: "ChainLinkage DeFi", icon: Rocket, duration: "12 months", category: "transformation" },
    { endpoint: "/api/playbook/seed/consent-gate", name: "Consent Gate Lifecycle", icon: Shield, duration: "3 months", category: "transformation" },
    { endpoint: "/api/playbook/seed/breach-response", name: "Privacy Breach Response", icon: Siren, duration: "1 month", category: "incident" },
    { endpoint: "/api/playbook/seed/privacy-analytics", name: "Privacy-Preserving Analytics", icon: BarChart3, duration: "2 months", category: "engineering" },
    { endpoint: "/api/playbook/seed/ma-due-diligence", name: "M&A Due Diligence", icon: Briefcase, duration: "1 month", category: "governance" },
    { endpoint: "/api/playbook/seed/employee-privacy", name: "Employee Privacy", icon: UserCog, duration: "2 months", category: "governance" },
    { endpoint: "/api/playbook/seed/smart-contract-privacy", name: "Smart Contract Privacy", icon: FileCode, duration: "3 months", category: "engineering" },
  ];

  if (selectedScenarioId && selectedScenario) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <ScenarioDetail 
          scenario={selectedScenario} 
          onBack={() => setSelectedScenarioId(null)} 
        />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Implementation Playbook</h1>
            <p className="text-muted-foreground">Step-by-step guides for privacy compliance transformations</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" className="gap-2" asChild data-testid="button-audit-log">
            <Link href="/audit-log">
              <History className="h-4 w-4" />
              Audit Log
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={isSeeding} data-testid="button-add-playbook">
                {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Add Playbook
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Transformation Journeys</DropdownMenuLabel>
              {playbooks.filter(p => p.category === "transformation").map(playbook => (
                <DropdownMenuItem 
                  key={playbook.endpoint}
                  onClick={() => seedScenario(playbook.endpoint, playbook.name)}
                  data-testid={`menu-item-${playbook.endpoint.split('/').pop()}`}
                >
                  <playbook.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <div>{playbook.name}</div>
                    <div className="text-xs text-muted-foreground">{playbook.duration}</div>
                  </div>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Incident Response</DropdownMenuLabel>
              {playbooks.filter(p => p.category === "incident").map(playbook => (
                <DropdownMenuItem 
                  key={playbook.endpoint}
                  onClick={() => seedScenario(playbook.endpoint, playbook.name)}
                  data-testid={`menu-item-${playbook.endpoint.split('/').pop()}`}
                >
                  <playbook.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <div>{playbook.name}</div>
                    <div className="text-xs text-muted-foreground">{playbook.duration}</div>
                  </div>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Privacy Engineering</DropdownMenuLabel>
              {playbooks.filter(p => p.category === "engineering").map(playbook => (
                <DropdownMenuItem 
                  key={playbook.endpoint}
                  onClick={() => seedScenario(playbook.endpoint, playbook.name)}
                  data-testid={`menu-item-${playbook.endpoint.split('/').pop()}`}
                >
                  <playbook.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <div>{playbook.name}</div>
                    <div className="text-xs text-muted-foreground">{playbook.duration}</div>
                  </div>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Governance</DropdownMenuLabel>
              {playbooks.filter(p => p.category === "governance").map(playbook => (
                <DropdownMenuItem 
                  key={playbook.endpoint}
                  onClick={() => seedScenario(playbook.endpoint, playbook.name)}
                  data-testid={`menu-item-${playbook.endpoint.split('/').pop()}`}
                >
                  <playbook.icon className="mr-2 h-4 w-4" />
                  <div className="flex-1">
                    <div>{playbook.name}</div>
                    <div className="text-xs text-muted-foreground">{playbook.duration}</div>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Scenarios</p>
                <p className="text-2xl font-bold">{scenarios?.length || 0}</p>
              </div>
              <BookOpen className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{scenarios?.filter(s => s.status === "in_progress").length || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{scenarios?.filter(s => s.status === "completed").length || 0}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : scenarios && scenarios.length > 0 ? (
        <div className="grid grid-cols-2 gap-6">
          {scenarios.map((scenario) => (
            <ScenarioCard 
              key={scenario.id} 
              scenario={scenario} 
              onSelect={() => setSelectedScenarioId(scenario.id)} 
            />
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Playbooks Yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Get started with step-by-step privacy compliance transformations. Choose from 7 pre-built "Battle-Ready" scenarios.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full max-w-2xl">
              {playbooks.map(playbook => (
                <Button 
                  key={playbook.endpoint}
                  variant="outline" 
                  className="flex flex-col h-auto py-3 gap-1"
                  onClick={() => seedScenario(playbook.endpoint, playbook.name)}
                  disabled={isSeeding}
                  data-testid={`button-empty-${playbook.endpoint.split('/').pop()}`}
                >
                  <playbook.icon className="h-5 w-5 mb-1" />
                  <span className="text-xs font-medium">{playbook.name}</span>
                  <span className="text-xs text-muted-foreground">{playbook.duration}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
