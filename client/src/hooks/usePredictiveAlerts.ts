import { useQuery } from "@tanstack/react-query";
import { useMissionControlPreferences } from "./useMissionControlPreferences";
import { useCallback } from "react";

export type AlertUrgency = "info" | "warning" | "urgent";

export interface PredictiveAlert {
  id: string;
  type: "dsar" | "audit" | "policy" | "incident" | "training" | "calendar";
  title: string;
  message: string;
  timeframe: string;
  confidence: number;
  urgency: AlertUrgency;
  actionUrl?: string;
  actionLabel?: string;
  metric?: number;
}

interface PredictiveAlertsResponse {
  alerts: PredictiveAlert[];
  generatedAt: string;
}

export function usePredictiveAlerts() {
  const { preferences, updatePreferences } = useMissionControlPreferences();
  const dismissedAlerts = preferences.dismissedAlerts || [];

  const query = useQuery<PredictiveAlertsResponse>({
    queryKey: ["/api/mission-control/predictive-alerts"],
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const visibleAlerts = (query.data?.alerts || []).filter(
    (alert) => !dismissedAlerts.includes(alert.id),
  );

  const dismissAlert = useCallback(
    (alertId: string) => {
      updatePreferences((prev) => ({
        ...prev,
        dismissedAlerts: [...(prev.dismissedAlerts || []), alertId],
      }));
    },
    [updatePreferences],
  );

  const restoreAlert = useCallback(
    (alertId: string) => {
      updatePreferences((prev) => ({
        ...prev,
        dismissedAlerts: (prev.dismissedAlerts || []).filter((id) => id !== alertId),
      }));
    },
    [updatePreferences],
  );

  const restoreAllAlerts = useCallback(() => {
    updatePreferences((prev) => ({
      ...prev,
      dismissedAlerts: [],
    }));
  }, [updatePreferences]);

  return {
    alerts: visibleAlerts,
    allAlerts: query.data?.alerts || [],
    dismissedAlerts,
    isLoading: query.isLoading,
    error: query.error,
    generatedAt: query.data?.generatedAt,
    dismissAlert,
    restoreAlert,
    restoreAllAlerts,
    refetch: query.refetch,
  };
}
