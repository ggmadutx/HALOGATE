import { useState, useCallback, useMemo, useEffect, useSyncExternalStore } from "react";
import {
  type ArchetypeId,
  CUSTOMER_ARCHETYPES,
  getJourneyProgress,
  getOverallJourneyProgress,
  getArchetypeFeatures,
} from "@/lib/customerArchetypes";
import { featureRegistry } from "@/lib/featureRegistry";

const ARCHETYPE_KEY = "halogate_customer_archetype";
const SHOW_ALL_KEY = "halogate_show_all_features";
const ARCHETYPE_CHANGE_EVENT = "halogate:archetype-changed";
const SHOW_ALL_CHANGE_EVENT = "halogate:show-all-changed";

const archetypeListeners = new Set<() => void>();
const showAllListeners = new Set<() => void>();

function notifyArchetypeListeners() {
  archetypeListeners.forEach((l) => l());
}

function notifyShowAllListeners() {
  showAllListeners.forEach((l) => l());
}

function getStoredArchetype(): ArchetypeId | null {
  try {
    const stored = localStorage.getItem(ARCHETYPE_KEY);
    if (stored && stored in CUSTOMER_ARCHETYPES) {
      return stored as ArchetypeId;
    }
    return null;
  } catch {
    return null;
  }
}

function getStoredShowAll(): boolean {
  try {
    return localStorage.getItem(SHOW_ALL_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeArchetype(listener: () => void) {
  archetypeListeners.add(listener);
  const handler = () => listener();
  window.addEventListener(ARCHETYPE_CHANGE_EVENT, handler);
  return () => {
    archetypeListeners.delete(listener);
    window.removeEventListener(ARCHETYPE_CHANGE_EVENT, handler);
  };
}

function subscribeShowAll(listener: () => void) {
  showAllListeners.add(listener);
  const handler = () => listener();
  window.addEventListener(SHOW_ALL_CHANGE_EVENT, handler);
  return () => {
    showAllListeners.delete(listener);
    window.removeEventListener(SHOW_ALL_CHANGE_EVENT, handler);
  };
}

export function useCustomerArchetype() {
  const selectedArchetype = useSyncExternalStore(
    subscribeArchetype,
    getStoredArchetype,
    () => null
  );

  const showAllFeatures = useSyncExternalStore(
    subscribeShowAll,
    getStoredShowAll,
    () => false
  );

  const setSelectedArchetype = useCallback((id: ArchetypeId | null) => {
    if (id) {
      localStorage.setItem(ARCHETYPE_KEY, id);
    } else {
      localStorage.removeItem(ARCHETYPE_KEY);
    }
    notifyArchetypeListeners();
    window.dispatchEvent(new CustomEvent(ARCHETYPE_CHANGE_EVENT));
  }, []);

  const setShowAllFeatures = useCallback((show: boolean) => {
    localStorage.setItem(SHOW_ALL_KEY, String(show));
    notifyShowAllListeners();
    window.dispatchEvent(new CustomEvent(SHOW_ALL_CHANGE_EVENT));
  }, []);

  const archetype = useMemo(() => {
    if (!selectedArchetype) return null;
    return CUSTOMER_ARCHETYPES[selectedArchetype] ?? null;
  }, [selectedArchetype]);

  const featureSet = useMemo(() => {
    if (!selectedArchetype) return { primary: [], secondary: [], all: [] };
    return getArchetypeFeatures(selectedArchetype);
  }, [selectedArchetype]);

  const isFeatureRelevant = useCallback(
    (featureId: string) => {
      if (!selectedArchetype || showAllFeatures) return true;
      return featureSet.all.includes(featureId);
    },
    [selectedArchetype, showAllFeatures, featureSet]
  );

  const isFeaturePrimary = useCallback(
    (featureId: string) => {
      if (!selectedArchetype) return false;
      return featureSet.primary.includes(featureId);
    },
    [selectedArchetype, featureSet]
  );

  const relevantFeatureCount = useMemo(() => {
    if (!selectedArchetype) return featureRegistry.length;
    return featureSet.all.length;
  }, [selectedArchetype, featureSet]);

  return {
    selectedArchetype,
    setSelectedArchetype,
    archetype,
    showAllFeatures,
    setShowAllFeatures,
    isFeatureRelevant,
    isFeaturePrimary,
    relevantFeatureCount,
    featureSet,
  };
}

export function useJourneyProgress(archetypeId: ArchetypeId | null) {
  const [exploredFeatures, setExploredFeatures] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const usageData = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
      const explored = new Set<string>(
        Object.entries(usageData)
          .filter(([, count]) => (count as number) > 0)
          .map(([id]) => id)
      );
      setExploredFeatures(explored);
    } catch {
      setExploredFeatures(new Set());
    }

    const poll = setInterval(() => {
      try {
        const usageData = JSON.parse(localStorage.getItem("featureUsageCount") || "{}");
        const explored = new Set<string>(
          Object.entries(usageData)
            .filter(([, count]) => (count as number) > 0)
            .map(([id]) => id)
        );
        setExploredFeatures(explored);
      } catch {}
    }, 5000);

    return () => clearInterval(poll);
  }, []);

  const phaseProgress = useMemo(() => {
    if (!archetypeId) return [];
    return getJourneyProgress(archetypeId, exploredFeatures);
  }, [archetypeId, exploredFeatures]);

  const overallProgress = useMemo(() => {
    if (!archetypeId) return { completed: 0, total: 0, percentage: 0 };
    return getOverallJourneyProgress(archetypeId, exploredFeatures);
  }, [archetypeId, exploredFeatures]);

  return { phaseProgress, overallProgress, exploredFeatures };
}
