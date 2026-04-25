import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  type PartnerArchetypeId,
  PARTNER_ARCHETYPES,
  getPartnerJourneyProgress,
  getPartnerOverallProgress,
  getPartnerArchetypeFeatures,
} from "@/lib/partnerArchetypes";

const ARCHETYPE_KEY = "halogate_partner_archetype";
const SHOW_ALL_KEY = "halogate_partner_show_all";
const CHANGE_EVENT = "halogate:partner-archetype-changed";
const SHOW_ALL_EVENT = "halogate:partner-show-all-changed";
const VISITED_KEY = "halogate_partner_visited_paths";
const VISITED_EVENT = "halogate:partner-visited-changed";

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

function getStored(): PartnerArchetypeId | null {
  try {
    const stored = localStorage.getItem(ARCHETYPE_KEY);
    if (stored && stored in PARTNER_ARCHETYPES) return stored as PartnerArchetypeId;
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

function subArchetype(listener: () => void) {
  archetypeListeners.add(listener);
  const handler = () => listener();
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    archetypeListeners.delete(listener);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

function subShowAll(listener: () => void) {
  showAllListeners.add(listener);
  const handler = () => listener();
  window.addEventListener(SHOW_ALL_EVENT, handler);
  return () => {
    showAllListeners.delete(listener);
    window.removeEventListener(SHOW_ALL_EVENT, handler);
  };
}

function getVisitedSnapshot(): string {
  try {
    return localStorage.getItem(VISITED_KEY) || "{}";
  } catch {
    return "{}";
  }
}

function subVisited(listener: () => void) {
  visitedListeners.add(listener);
  const handler = () => listener();
  window.addEventListener(VISITED_EVENT, handler);
  return () => {
    visitedListeners.delete(listener);
    window.removeEventListener(VISITED_EVENT, handler);
  };
}

export function usePartnerArchetype() {
  const selectedArchetype = useSyncExternalStore(subArchetype, getStored, () => null);
  const showAllFeatures = useSyncExternalStore(subShowAll, getShowAll, () => false);

  const setSelectedArchetype = useCallback((id: PartnerArchetypeId | null) => {
    if (id) {
      localStorage.setItem(ARCHETYPE_KEY, id);
    } else {
      localStorage.removeItem(ARCHETYPE_KEY);
    }
    notifyArchetype();
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }, []);

  const setShowAllFeatures = useCallback((show: boolean) => {
    localStorage.setItem(SHOW_ALL_KEY, String(show));
    notifyShowAll();
    window.dispatchEvent(new CustomEvent(SHOW_ALL_EVENT));
  }, []);

  const archetype = useMemo(() => {
    if (!selectedArchetype) return null;
    return PARTNER_ARCHETYPES[selectedArchetype] ?? null;
  }, [selectedArchetype]);

  const featureSet = useMemo(() => {
    if (!selectedArchetype)
      return { primary: [] as string[], secondary: [] as string[], all: [] as string[] };
    return getPartnerArchetypeFeatures(selectedArchetype);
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

export function trackPartnerPageVisit(path: string) {
  try {
    const data = JSON.parse(localStorage.getItem(VISITED_KEY) || "{}");
    data[path] = (data[path] || 0) + 1;
    localStorage.setItem(VISITED_KEY, JSON.stringify(data));
    notifyVisited();
    window.dispatchEvent(new CustomEvent(VISITED_EVENT));
  } catch {}
}

export function usePartnerJourneyProgress(archetypeId: PartnerArchetypeId | null) {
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
    return getPartnerJourneyProgress(archetypeId, visitedPaths);
  }, [archetypeId, visitedPaths]);

  const overallProgress = useMemo(() => {
    if (!archetypeId) return { completed: 0, total: 0, percentage: 0 };
    return getPartnerOverallProgress(archetypeId, visitedPaths);
  }, [archetypeId, visitedPaths]);

  return { phaseProgress, overallProgress, visitedPaths };
}
