import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import type { QuickStartTask } from "@/components/guidance/QuickStartChecklist";
import type { Feature } from "@/lib/featureRegistry";
import type { WorkflowMode, WidgetConfig } from "@/lib/roleConfig";

export interface WorkflowContextData {
  auditId?: string;
  auditName?: string;
  auditDeadline?: string;
  incidentId?: string;
  dsarId?: string;
  vendorId?: string;
  policyId?: string;
}

export interface MissionControlPreferences {
  favorites: string[];
  recent: string[];
  pinnedFeatures: string[];
  welcomeBannerDismissed: boolean;
  quickStartTasks: Record<string, QuickStartTask[]>;
  expandedDomains: string[];
  recentSearches: string[];
  selectedPreset?: string;
  activeWorkflowMode?: WorkflowMode;
  workflowContext?: WorkflowContextData;
  workflowPanelMinimized?: boolean;
  customLayouts?: Record<string, WidgetConfig[]>;
  activeLayoutView?: string;
  pinnedWidgets?: string[];
  dismissedAlerts?: string[];
  reducedMotion?: boolean;
  highContrast?: boolean;
}

interface UserPreferences {
  id: string;
  userId: string;
  theme: string | null;
  completedTours: string[];
  recentCommands: { id: string; query: string; timestamp: number }[];
  missionControlPreferences: MissionControlPreferences | null;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "halogate_mission_control_prefs";
const MAX_RECENT = 6;
const MAX_RECENT_SEARCHES = 5;
const SYNC_DEBOUNCE_MS = 500;

const defaultPreferences: MissionControlPreferences = {
  favorites: [],
  recent: [],
  pinnedFeatures: [],
  welcomeBannerDismissed: false,
  quickStartTasks: {},
  expandedDomains: [],
  recentSearches: [],
  reducedMotion: false,
  highContrast: false,
};

function getLocalPreferences(): MissionControlPreferences {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultPreferences, ...parsed };
    }
  } catch (error) {
    console.error("Failed to load preferences from localStorage:", error);
  }
  return defaultPreferences;
}

function setLocalPreferences(prefs: MissionControlPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (error) {
    console.error("Failed to save preferences to localStorage:", error);
  }
}

/**
 * Custom hook for managing Mission Control user preferences
 * Uses hybrid localStorage + database sync for fast reads and cross-device persistence
 */
export function useMissionControlPreferences() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user;

  const [preferences, setPreferences] = useState<MissionControlPreferences>(getLocalPreferences);
  const syncTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch preferences from server
  const preferencesQuery = useQuery<UserPreferences | null>({
    queryKey: ["/api/user/preferences"],
    enabled: isAuthenticated && !isAuthLoading,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
  });

  const serverPreferences = preferencesQuery.data;
  const isPreferencesLoaded = preferencesQuery.isFetched;

  // Sync mutation for updating server
  const updatePreferencesMutation = useMutation({
    mutationFn: async (prefs: MissionControlPreferences) => {
      return apiRequest("PATCH", "/api/user/preferences", {
        missionControlPreferences: prefs,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
    onError: (error) => {
      console.error("Failed to sync preferences to server:", error);
    },
  });

  // Sync localStorage with server data on initial load
  useEffect(() => {
    if (serverPreferences?.missionControlPreferences) {
      const merged = { ...defaultPreferences, ...serverPreferences.missionControlPreferences };
      setLocalPreferences(merged);
      setPreferences(merged);
    }
  }, [serverPreferences?.missionControlPreferences]);

  // Listen for storage events to sync across components/tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          setPreferences({ ...defaultPreferences, ...updated });
        } catch (error) {
          console.error("Failed to parse storage update:", error);
        }
      }
    };

    // Also dispatch a custom event for same-tab updates
    const handleCustomStorageChange = (e: CustomEvent<MissionControlPreferences>) => {
      setPreferences(e.detail);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("missionControlPrefsUpdate" as any, handleCustomStorageChange as any);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "missionControlPrefsUpdate" as any,
        handleCustomStorageChange as any,
      );
    };
  }, []);

  // Debounced sync to server
  const syncToServer = useCallback(
    (prefs: MissionControlPreferences) => {
      if (!isAuthenticated || !isPreferencesLoaded) return;

      // Clear existing timer
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }

      // Set new timer for debounced sync
      syncTimerRef.current = setTimeout(() => {
        updatePreferencesMutation.mutate(prefs);
      }, SYNC_DEBOUNCE_MS);
    },
    [isAuthenticated, isPreferencesLoaded, updatePreferencesMutation],
  );

  // Update both localStorage and trigger server sync
  const updatePreferences = useCallback(
    (updater: (prev: MissionControlPreferences) => MissionControlPreferences) => {
      setPreferences((prev) => {
        const updated = updater(prev);
        setLocalPreferences(updated);
        syncToServer(updated);
        // Dispatch custom event to notify other hook instances in the same tab
        window.dispatchEvent(new CustomEvent("missionControlPrefsUpdate", { detail: updated }));
        return updated;
      });
    },
    [syncToServer],
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  // Toggle favorite
  const toggleFavorite = useCallback(
    (featureId: string) => {
      updatePreferences((prev) => ({
        ...prev,
        favorites: prev.favorites.includes(featureId)
          ? prev.favorites.filter((id) => id !== featureId)
          : [...prev.favorites, featureId],
      }));
    },
    [updatePreferences],
  );

  // Track feature access (add to recent)
  const trackFeatureAccess = useCallback(
    (featureId: string) => {
      updatePreferences((prev) => {
        const filtered = prev.recent.filter((id) => id !== featureId);
        return {
          ...prev,
          recent: [featureId, ...filtered].slice(0, MAX_RECENT),
        };
      });
    },
    [updatePreferences],
  );

  // Toggle pin
  const togglePin = useCallback(
    (featureId: string) => {
      updatePreferences((prev) => ({
        ...prev,
        pinnedFeatures: prev.pinnedFeatures.includes(featureId)
          ? prev.pinnedFeatures.filter((id) => id !== featureId)
          : [...prev.pinnedFeatures, featureId],
      }));
    },
    [updatePreferences],
  );

  // Dismiss welcome banner
  const dismissWelcomeBanner = useCallback(() => {
    updatePreferences((prev) => ({
      ...prev,
      welcomeBannerDismissed: true,
    }));
  }, [updatePreferences]);

  // Update quick start tasks for a specific industry
  const updateQuickStartTasks = useCallback(
    (industry: string, tasks: QuickStartTask[]) => {
      updatePreferences((prev) => ({
        ...prev,
        quickStartTasks: {
          ...prev.quickStartTasks,
          [industry]: tasks,
        },
      }));
    },
    [updatePreferences],
  );

  // Toggle quick start task completion
  const toggleQuickStartTask = useCallback(
    (industry: string, taskId: string) => {
      updatePreferences((prev) => {
        const industryTasks = prev.quickStartTasks[industry] || [];
        const updatedTasks = industryTasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task,
        );
        return {
          ...prev,
          quickStartTasks: {
            ...prev.quickStartTasks,
            [industry]: updatedTasks,
          },
        };
      });
    },
    [updatePreferences],
  );

  // Toggle domain expansion
  const toggleDomainExpansion = useCallback(
    (domain: string) => {
      updatePreferences((prev) => ({
        ...prev,
        expandedDomains: prev.expandedDomains.includes(domain)
          ? prev.expandedDomains.filter((d) => d !== domain)
          : [...prev.expandedDomains, domain],
      }));
    },
    [updatePreferences],
  );

  // Add recent search
  const addRecentSearch = useCallback(
    (query: string) => {
      if (!query.trim()) return;

      updatePreferences((prev) => {
        const filtered = prev.recentSearches.filter((s) => s !== query);
        return {
          ...prev,
          recentSearches: [query, ...filtered].slice(0, MAX_RECENT_SEARCHES),
        };
      });
    },
    [updatePreferences],
  );

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    updatePreferences((prev) => ({
      ...prev,
      recentSearches: [],
    }));
  }, [updatePreferences]);

  // Set selected dashboard preset
  const setSelectedPreset = useCallback(
    (preset: string | undefined) => {
      updatePreferences((prev) => ({
        ...prev,
        selectedPreset: preset,
      }));
    },
    [updatePreferences],
  );

  // Save custom layout for a view
  const saveCustomLayout = useCallback(
    (viewName: string, widgets: WidgetConfig[]) => {
      updatePreferences((prev) => ({
        ...prev,
        customLayouts: {
          ...prev.customLayouts,
          [viewName]: widgets,
        },
      }));
    },
    [updatePreferences],
  );

  // Delete a custom layout view
  const deleteCustomLayout = useCallback(
    (viewName: string) => {
      updatePreferences((prev) => {
        const { [viewName]: _, ...rest } = prev.customLayouts || {};
        return {
          ...prev,
          customLayouts: rest,
          activeLayoutView: prev.activeLayoutView === viewName ? undefined : prev.activeLayoutView,
        };
      });
    },
    [updatePreferences],
  );

  // Set active layout view
  const setActiveLayoutView = useCallback(
    (viewName: string | undefined) => {
      updatePreferences((prev) => ({
        ...prev,
        activeLayoutView: viewName,
      }));
    },
    [updatePreferences],
  );

  // Toggle pinned widget
  const togglePinnedWidget = useCallback(
    (widgetId: string) => {
      updatePreferences((prev) => ({
        ...prev,
        pinnedWidgets: (prev.pinnedWidgets || []).includes(widgetId)
          ? (prev.pinnedWidgets || []).filter((id) => id !== widgetId)
          : [...(prev.pinnedWidgets || []), widgetId],
      }));
    },
    [updatePreferences],
  );

  // Reset all preferences
  const resetPreferences = useCallback(() => {
    setPreferences(defaultPreferences);
    setLocalPreferences(defaultPreferences);
    if (isAuthenticated && isPreferencesLoaded) {
      updatePreferencesMutation.mutate(defaultPreferences);
    }
  }, [isAuthenticated, isPreferencesLoaded, updatePreferencesMutation]);

  // Toggle accessibility preference
  const toggleAccessibilityPreference = useCallback(
    (key: "reducedMotion" | "highContrast") => {
      updatePreferences((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    },
    [updatePreferences],
  );

  return {
    preferences,
    updatePreferences,
    toggleFavorite,
    trackFeatureAccess,
    togglePin,
    dismissWelcomeBanner,
    updateQuickStartTasks,
    toggleQuickStartTask,
    toggleDomainExpansion,
    addRecentSearch,
    clearRecentSearches,
    setSelectedPreset,
    saveCustomLayout,
    deleteCustomLayout,
    setActiveLayoutView,
    togglePinnedWidget,
    toggleAccessibilityPreference,
    resetPreferences,
  };
}

/**
 * Hook to get favorite and recent features as Feature objects
 */
export function useFavoriteAndRecentFeatures(
  favorites: string[],
  recent: string[],
  allFeatures: Feature[],
): { favoriteFeatures: Feature[]; recentFeatures: Feature[] } {
  const favoriteFeatures = favorites
    .map((id) => allFeatures.find((f) => f.id === id))
    .filter((f): f is Feature => f !== undefined);

  const recentFeatures = recent
    .map((id) => allFeatures.find((f) => f.id === id))
    .filter((f): f is Feature => f !== undefined);

  return { favoriteFeatures, recentFeatures };
}
