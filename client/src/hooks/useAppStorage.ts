import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

type StorageType = "local" | "session";

interface UseAppStorageOptions {
  serializer?: (value: any) => string;
  deserializer?: (value: string) => any;
  syncAcrossTabs?: boolean;
}

interface AppStoragePreferences {
  appStorageData?: Record<string, any>;
  [key: string]: any;
}

export function useAppStorage<T>(
  key: string,
  defaultValue: T,
  storageType: StorageType = "local",
  options: UseAppStorageOptions = {},
): [T, (value: T) => void, () => void] {
  const { serializer = JSON.stringify, deserializer = JSON.parse, syncAcrossTabs = true } = options;

  const { user, isAuthenticated } = useAuth();
  const useApi = isAuthenticated && storageType === "local";

  const storage = storageType === "local" ? localStorage : sessionStorage;

  const preferencesQuery = useQuery<AppStoragePreferences | null>({
    queryKey: ["/api/user/preferences"],
    enabled: useApi,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (appStorageData: Record<string, any>) => {
      return apiRequest("PATCH", "/api/user/preferences", { appStorageData });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
  });

  const [storedValue, setStoredValue] = useState<T>(() => {
    if (useApi && preferencesQuery.data?.appStorageData?.[key] !== undefined) {
      return preferencesQuery.data.appStorageData[key] as T;
    }
    try {
      const item = storage.getItem(key);
      return item ? deserializer(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading ${storageType}Storage key "${key}":`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    if (useApi && preferencesQuery.isFetched && preferencesQuery.data?.appStorageData) {
      const serverValue = preferencesQuery.data.appStorageData[key];
      if (serverValue !== undefined) {
        setStoredValue(serverValue as T);
      }
    }
  }, [useApi, preferencesQuery.isFetched, preferencesQuery.data?.appStorageData, key]);

  const setValue = useCallback(
    (value: T) => {
      try {
        setStoredValue(value);

        if (useApi) {
          const currentData = preferencesQuery.data?.appStorageData || {};
          updatePreferencesMutation.mutate({ ...currentData, [key]: value });
        } else {
          storage.setItem(key, serializer(value));
        }
      } catch (error) {
        console.error(`Error setting ${storageType}Storage key "${key}":`, error);
      }
    },
    [
      key,
      serializer,
      storage,
      storageType,
      useApi,
      preferencesQuery.data?.appStorageData,
      updatePreferencesMutation,
    ],
  );

  const removeValue = useCallback(() => {
    try {
      setStoredValue(defaultValue);

      if (useApi) {
        const currentData = { ...(preferencesQuery.data?.appStorageData || {}) };
        delete currentData[key];
        updatePreferencesMutation.mutate(currentData);
      } else {
        storage.removeItem(key);
      }
    } catch (error) {
      console.error(`Error removing ${storageType}Storage key "${key}":`, error);
    }
  }, [
    key,
    defaultValue,
    storage,
    storageType,
    useApi,
    preferencesQuery.data?.appStorageData,
    updatePreferencesMutation,
  ]);

  useEffect(() => {
    if (!syncAcrossTabs || storageType !== "local" || useApi) return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(deserializer(e.newValue));
        } catch (error) {
          console.error(`Error syncing storage change for key "${key}":`, error);
        }
      } else if (e.key === key && e.newValue === null) {
        setStoredValue(defaultValue);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key, defaultValue, deserializer, syncAcrossTabs, storageType, useApi]);

  return [storedValue, setValue, removeValue];
}

export function useRedirectPath(): [string | null, (path: string) => void, () => void] {
  return useAppStorage<string | null>("halogate_return_to", null, "session", {
    syncAcrossTabs: false,
  });
}

export function useComprehensiveProgram<T>(): [T | null, (program: T) => void, () => void] {
  return useAppStorage<T | null>("comprehensiveProgram", null, "local");
}

export interface UserPreferences {
  theme?: "light" | "dark" | "system";
  sidebarCollapsed?: boolean;
  notificationsEnabled?: boolean;
  tourCompleted?: string[];
  dismissedNudges?: string[];
}

export function useUserPreferences(): [
  UserPreferences,
  (prefs: Partial<UserPreferences>) => void,
  () => void,
] {
  const [prefs, setPrefs, removePrefs] = useAppStorage<UserPreferences>(
    "userPreferences",
    {},
    "local",
  );

  const updatePreferences = useCallback(
    (updates: Partial<UserPreferences>) => {
      setPrefs({ ...prefs, ...updates });
    },
    [prefs, setPrefs],
  );

  return [prefs, updatePreferences, removePrefs];
}

export function useTourCompletion(tourId: string): [boolean, () => void, () => void] {
  const [prefs, updatePrefs] = useUserPreferences();
  const completed = prefs.tourCompleted?.includes(tourId) ?? false;

  const markComplete = useCallback(() => {
    const tourCompleted = prefs.tourCompleted || [];
    if (!tourCompleted.includes(tourId)) {
      updatePrefs({ tourCompleted: [...tourCompleted, tourId] });
    }
  }, [tourId, prefs.tourCompleted, updatePrefs]);

  const markIncomplete = useCallback(() => {
    const tourCompleted = prefs.tourCompleted || [];
    updatePrefs({ tourCompleted: tourCompleted.filter((id) => id !== tourId) });
  }, [tourId, prefs.tourCompleted, updatePrefs]);

  return [completed, markComplete, markIncomplete];
}

export function useNudgeDismissed(nudgeId: string): [boolean, () => void, () => void] {
  const [prefs, updatePrefs] = useUserPreferences();
  const dismissed = prefs.dismissedNudges?.includes(nudgeId) ?? false;

  const dismiss = useCallback(() => {
    const dismissedNudges = prefs.dismissedNudges || [];
    if (!dismissedNudges.includes(nudgeId)) {
      updatePrefs({ dismissedNudges: [...dismissedNudges, nudgeId] });
    }
  }, [nudgeId, prefs.dismissedNudges, updatePrefs]);

  const undismiss = useCallback(() => {
    const dismissedNudges = prefs.dismissedNudges || [];
    updatePrefs({ dismissedNudges: dismissedNudges.filter((id) => id !== nudgeId) });
  }, [nudgeId, prefs.dismissedNudges, updatePrefs]);

  return [dismissed, dismiss, undismiss];
}

export function useFormDraft<T>(formId: string): [T | null, (draft: T) => void, () => void] {
  return useAppStorage<T | null>(`formDraft_${formId}`, null, "local");
}

export function useRecentItems<T extends { id: string }>(
  key: string,
  maxItems: number = 10,
): [T[], (item: T) => void, () => void] {
  const [items, setItems, removeItems] = useAppStorage<T[]>(`recent_${key}`, [], "local");

  const addItem = useCallback(
    (item: T) => {
      const filtered = items.filter((i) => i.id !== item.id);
      const updated = [item, ...filtered].slice(0, maxItems);
      setItems(updated);
    },
    [items, maxItems, setItems],
  );

  return [items, addItem, removeItems];
}

export function clearAllAppStorage() {
  try {
    const authKeys = ["auth_token", "user_session"];
    const preservedData: Record<string, string> = {};

    authKeys.forEach((key) => {
      const value = localStorage.getItem(key);
      if (value) preservedData[key] = value;
    });

    localStorage.clear();

    Object.entries(preservedData).forEach(([key, value]) => {
      localStorage.setItem(key, value);
    });
  } catch (error) {
    console.error("Error clearing app storage:", error);
  }
}

export function getStorageSize(storageType: StorageType = "local"): number {
  const storage = storageType === "local" ? localStorage : sessionStorage;
  let total = 0;

  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key) {
      const value = storage.getItem(key);
      if (value) {
        total += key.length + value.length;
      }
    }
  }

  return total;
}

export function formatStorageSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
