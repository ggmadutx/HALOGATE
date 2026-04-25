import { useQuery } from "@tanstack/react-query";
import type { WorkflowInstance } from "@/components/dashboard/WorkflowProgressDashboard";

export type { WorkflowInstance };

export interface DbWorkflowInstance {
  id: number;
  workflowDefinitionId: number;
  name: string;
  status: string;
  currentStepId: string | null;
  startedBy: string | null;
  startedAt: string | null;
  completedAt: string | null;
  stepExecutions?: Array<{ assignedTo?: string; status?: string }>;
}

export interface WorkflowApiResponse {
  instances: DbWorkflowInstance[];
  total: number;
}

const VALID_STATUSES: WorkflowInstance["status"][] = [
  "pending",
  "in_progress",
  "completed",
  "failed",
  "cancelled",
];

export function mapDbToUiInstance(inst: DbWorkflowInstance): WorkflowInstance {
  const steps = inst.stepExecutions || [];
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const status = VALID_STATUSES.includes(inst.status as WorkflowInstance["status"])
    ? (inst.status as WorkflowInstance["status"])
    : "pending";

  return {
    id: String(inst.id),
    workflowId: String(inst.workflowDefinitionId || inst.id),
    workflowName: inst.name || "Unnamed Workflow",
    status,
    currentStep: completedSteps,
    totalSteps: Math.max(steps.length, 1),
    assignedTo: steps[0]?.assignedTo || inst.startedBy || "Unassigned",
    startedAt: inst.startedAt || new Date().toISOString(),
    dueDate: undefined,
    priority: "medium",
    slaBreached: false,
  };
}

export function useWorkflowInstances() {
  const {
    data: response,
    isLoading,
    error,
  } = useQuery<WorkflowApiResponse>({
    queryKey: ["/api/workflows/instances"],
  });

  const instances = Array.isArray(response?.instances) ? response.instances : [];
  const mapped = instances.map(mapDbToUiInstance);

  return { instances: mapped, isLoading, error, total: response?.total ?? 0 };
}
