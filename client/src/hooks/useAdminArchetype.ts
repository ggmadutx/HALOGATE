import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  type AdminArchetypeId,
  ADMIN_ARCHETYPES,
  getAdminJourneyProgress,
  getAdminOverallProgress,
  getAdminArchetypeFeatures,
} from "@/lib/adminArchetypes";

const ARCHETYPE_KEY = "halogate_admin_archetype";
const SHOW_ALL_KEY = "halogate_admin_show_all";
const VISITED_KEY = "halogate_admin_visited_paths";

const archetypeListeners = new Set<() => void>();
const showAllListeners = new Set<() => void>();
const visitedListeners = new Set<() => void>();

function notifyArchetype() {
  archetypeListeners.forEach((l) => l());
}
function notifyShowAll() {
  showAllListeners.forEach((l) => l());
}
function notifyVisited() {
  visitedListeners.forEach((l) => l());
}

function getStored(): AdminArchetypeId | null {
  try {
    const stored = localStorage.getItem(ARCHETYPE_KEY);
    if (stored && stored in ADMIN_ARCHETYPES) return stored as AdminArchetypeId;
    return null;
  } catch {
    return null;
  }
}

function getShowAll(): boolean {
  try {
    return localStorage.getItem(SHOW_ALL_KEY) === "true";
  } catch {
    return false;
  }
}

function getVisitedSnapshot(): string {
  try {
    return localStorage.getItem(VISITED_KEY) || "{}";
  } catch {
    return "{}";
  }
}

function subArchetype(listener: () => void) {
  archetypeListeners.add(listener);
  return () => {
    archetypeListeners.delete(listener);
  };
}

function subShowAll(listener: () => void) {
  showAllListeners.add(listener);
  return () => {
    showAllListeners.delete(listener);
  };
}

function subVisited(listener: () => void) {
  visitedListeners.add(listener);
  return () => {
    visitedListeners.delete(listener);
  };
}

export function useAdminArchetype() {
  const selectedArchetype = useSyncExternalStore(subArchetype, getStored, () => null);
  const showAllFeatures = useSyncExternalStore(subShowAll, getShowAll, () => false);

  const setSelectedArchetype = useCallback((id: AdminArchetypeId | null) => {
    if (id) {
      localStorage.setItem(ARCHETYPE_KEY, id);
    } else {
      localStorage.removeItem(ARCHETYPE_KEY);
    }
    notifyArchetype();
  }, []);

  const setShowAllFeatures = useCallback((show: boolean) => {
    localStorage.setItem(SHOW_ALL_KEY, String(show));
    notifyShowAll();
  }, []);

  const archetype = useMemo(() => {
    if (!selectedArchetype) return null;
    return ADMIN_ARCHETYPES[selectedArchetype] ?? null;
  }, [selectedArchetype]);

  const featureSet = useMemo(() => {
    if (!selectedArchetype)
      return { primary: [] as string[], secondary: [] as string[], all: [] as string[] };
    return getAdminArchetypeFeatures(selectedArchetype);
  }, [selectedArchetype]);

  const isFeatureRelevant = useCallback(
    (href: string) => {
      if (!selectedArchetype || showAllFeatures) return true;
      return featureSet.all.includes(href);
    },
    [selectedArchetype, showAllFeatures, featureSet],
  );

  return {
    selectedArchetype,
    setSelectedArchetype,
    archetype,
    showAllFeatures,
    setShowAllFeatures,
    isFeatureRelevant,
    featureSet,
  };
}

export function trackAdminPageVisit(path: string) {
  try {
    const data = JSON.parse(localStorage.getItem(VISITED_KEY) || "{}");
    data[path] = (data[path] || 0) + 1;
    localStorage.setItem(VISITED_KEY, JSON.stringify(data));
    notifyVisited();
  } catch {}
}

export function useAdminJourneyProgress(archetypeId: AdminArchetypeId | null) {
  const visitedRaw = useSyncExternalStore(subVisited, getVisitedSnapshot, () => "{}");

  const visitedPaths = useMemo(() => {
    try {
      const data = JSON.parse(visitedRaw);
      return new Set<string>(Object.keys(data).filter((k) => data[k] > 0));
    } catch {
      return new Set<string>();
    }
  }, [visitedRaw]);

  const phaseProgress = useMemo(() => {
    if (!archetypeId) return [];
    return getAdminJourneyProgress(archetypeId, visitedPaths);
  }, [archetypeId, visitedPaths]);

  const overallProgress = useMemo(() => {
    if (!archetypeId) return { completed: 0, total: 0, percentage: 0 };
    return getAdminOverallProgress(archetypeId, visitedPaths);
  }, [archetypeId, visitedPaths]);

  return { phaseProgress, overallProgress, visitedPaths };
}
