import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useMissionControlPreferences,
  type WorkflowContextData,
} from "./useMissionControlPreferences";
import { WORKFLOW_MODES, type WorkflowMode, type WorkflowModeConfig } from "@/lib/roleConfig";

export interface WorkflowContextState {
  mode: WorkflowMode;
  config: WorkflowModeConfig;
  isActive: boolean;
  isMinimized: boolean;
  contextData: WorkflowContextData;
  serverData: WorkflowServerData | null;
  isLoading: boolean;
}

export interface WorkflowServerData {
  audit_prep?: {
    evidenceProgress: number;
    controlsTested: number;
    totalControls: number;
    findingsOpen: number;
    auditName?: string;
    deadline?: string;
  };
  incident_response?: {
    incidentId: string;
    severity: "low" | "medium" | "high" | "critical";
    timeElapsed: string;
    notificationsSent: number;
    status: string;
  };
  dsar_processing?: {
    activeDsars: number;
    dueWithin48h: number;
    averageResponseTime: string;
    overdue: number;
  };
  policy_review?: {
    policiesPending: number;
    approvalQueue: number;
    expiringSoon: number;
  };
  vendor_assessment?: {
    assessmentsDue: number;
    highRiskVendors: number;
    pendingReviews: number;
  };
}

export function useWorkflowMode() {
  const { preferences, updatePreferences } = useMissionControlPreferences();

  const activeMode = preferences.activeWorkflowMode || "none";
  const isMinimized = preferences.workflowPanelMinimized ?? false;
  const contextData = preferences.workflowContext || {};

  const workflowContextQuery = useQuery<WorkflowServerData>({
    queryKey: ["/api/mission-control/workflow-context", activeMode],
    enabled: activeMode !== "none",
    staleTime: 1000 * 30,
    refetchInterval: activeMode !== "none" ? 60000 : false,
  });

  const setActiveMode = useCallback(
    (mode: WorkflowMode) => {
      updatePreferences((prev) => ({
        ...prev,
        activeWorkflowMode: mode,
        workflowPanelMinimized: false,
      }));
    },
    [updatePreferences],
  );

  const deactivateMode = useCallback(() => {
    updatePreferences((prev) => ({
      ...prev,
      activeWorkflowMode: "none",
      workflowContext: {},
      workflowPanelMinimized: false,
    }));
  }, [updatePreferences]);

  const toggleMinimized = useCallback(() => {
    updatePreferences((prev) => ({
      ...prev,
      workflowPanelMinimized: !prev.workflowPanelMinimized,
    }));
  }, [updatePreferences]);

  const setMinimized = useCallback(
    (minimized: boolean) => {
      updatePreferences((prev) => ({
        ...prev,
        workflowPanelMinimized: minimized,
      }));
    },
    [updatePreferences],
  );

  const setWorkflowContext = useCallback(
    (data: Partial<WorkflowContextData>) => {
      updatePreferences((prev) => ({
        ...prev,
        workflowContext: {
          ...prev.workflowContext,
          ...data,
        },
      }));
    },
    [updatePreferences],
  );

  const state: WorkflowContextState = useMemo(
    () => ({
      mode: activeMode,
      config: WORKFLOW_MODES[activeMode],
      isActive: activeMode !== "none",
      isMinimized,
      contextData,
      serverData: workflowContextQuery.data || null,
      isLoading: workflowContextQuery.isLoading,
    }),
    [
      activeMode,
      isMinimized,
      contextData,
      workflowContextQuery.data,
      workflowContextQuery.isLoading,
    ],
  );

  return {
    state,
    setActiveMode,
    deactivateMode,
    toggleMinimized,
    setMinimized,
    setWorkflowContext,
    refetch: workflowContextQuery.refetch,
  };
}
