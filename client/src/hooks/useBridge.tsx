import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  type Region,
  type JurisdictionCountry,
  JURISDICTION_COUNTRIES,
  getCorridorSummary,
  getCorridorCommonality,
  getCorridorGapControls,
  getRelevantSidebarIds,
  getRelevantCapabilities,
  getBridgeStrategyByCountries,
  type CorridorSummary,
  type CapabilityRelevance,
  type RegulatoryCorridor,
  isMauritiusBridgeRecommended,
} from "@/lib/crossBorderEngine";

const BRIDGE_STORAGE_KEY = "halogate_active_bridge";

interface ReadinessItem {
  id: string;
  entityType: string;
  entityCode: string;
  status: string;
  score: number;
  completionPercentage: number;
}

interface BridgeState {
  sourceCountry: JurisdictionCountry | null;
  targetCountry: JurisdictionCountry | null;
  isActive: boolean;
}

interface BridgeContextValue {
  state: BridgeState;
  setSource: (country: JurisdictionCountry | null) => void;
  setTarget: (country: JurisdictionCountry | null) => void;
  clearBridge: () => void;
  corridorSummary: CorridorSummary | null;
  strategy: RegulatoryCorridor | null;
  commonality: number;
  gapControls: number;
  relevantSidebarIds: Set<string>;
  relevantCapabilities: CapabilityRelevance[];
  corridorLabel: string;
  countries: JurisdictionCountry[];
  primaryFocusAreas: string[];
  readiness: ReadinessItem | null;
  isLoadingReadiness: boolean;
  isMauritiusBridgeCandidate: boolean;
}

function loadStoredBridge(): BridgeState {
  try {
    const stored = localStorage.getItem(BRIDGE_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const src = JURISDICTION_COUNTRIES.find((c) => c.code === parsed.sourceCode) || null;
      const tgt = JURISDICTION_COUNTRIES.find((c) => c.code === parsed.targetCode) || null;
      return { sourceCountry: src, targetCountry: tgt, isActive: !!(src && tgt) };
    }
  } catch {}
  return { sourceCountry: null, targetCountry: null, isActive: false };
}

const BridgeContext = createContext<BridgeContextValue | null>(null);

export function BridgeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BridgeState>(loadStoredBridge);

  // Fetch live readiness data (Hybrid Join)
  const { data: readinessData, isLoading: isLoadingReadiness } = useQuery<ReadinessItem[]>({
    queryKey: ["/api/jurisdiction-mesh/readiness"],
  });

  const persist = useCallback(
    (src: JurisdictionCountry | null, tgt: JurisdictionCountry | null) => {
      try {
        localStorage.setItem(
          BRIDGE_STORAGE_KEY,
          JSON.stringify({
            sourceCode: src?.code || null,
            targetCode: tgt?.code || null,
          }),
        );
      } catch {}
    },
    [],
  );

  const setSource = useCallback(
    (country: JurisdictionCountry | null) => {
      setState((prev) => {
        const next = {
          ...prev,
          sourceCountry: country,
          isActive: !!(country && prev.targetCountry),
        };
        persist(country, prev.targetCountry);
        return next;
      });
    },
    [persist],
  );

  const setTarget = useCallback(
    (country: JurisdictionCountry | null) => {
      setState((prev) => {
        const next = {
          ...prev,
          targetCountry: country,
          isActive: !!(prev.sourceCountry && country),
        };
        persist(prev.sourceCountry, country);
        return next;
      });
    },
    [persist],
  );

  const clearBridge = useCallback(() => {
    setState({ sourceCountry: null, targetCountry: null, isActive: false });
    localStorage.removeItem(BRIDGE_STORAGE_KEY);
  }, []);

  const corridorId = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return null;
    return `${state.sourceCountry.code.toLowerCase()}-${state.targetCountry.code.toLowerCase()}`;
  }, [state.sourceCountry, state.targetCountry]);

  const readiness = useMemo(() => {
    if (!corridorId || !readinessData) return null;
    return readinessData.find((r) => r.entityCode === corridorId) || null;
  }, [corridorId, readinessData]);

  const corridorSummary = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return null;
    const summary = getCorridorSummary(
      state.sourceCountry.region,
      state.targetCountry.region,
      state.sourceCountry.code,
      state.targetCountry.code,
    );

    // Joint logic: overlay readiness if available
    if (readiness) {
      return {
        ...summary,
        readinessScore: readiness.score,
        status: readiness.status,
      };
    }
    return summary;
  }, [state.sourceCountry, state.targetCountry, readiness]);

  const commonality = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return 0;
    return getCorridorCommonality(
      state.sourceCountry.region,
      state.targetCountry.region,
      state.sourceCountry.code,
      state.targetCountry.code,
    );
  }, [state.sourceCountry, state.targetCountry]);

  const gapControls = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return 0;
    return getCorridorGapControls(
      state.sourceCountry.region,
      state.targetCountry.region,
      state.sourceCountry.code,
      state.targetCountry.code,
    );
  }, [state.sourceCountry, state.targetCountry]);

  const relevantSidebarIds = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return new Set<string>();
    return getRelevantSidebarIds(state.sourceCountry.region, state.targetCountry.region);
  }, [state.sourceCountry, state.targetCountry]);

  const relevantCapabilities = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return [];
    return getRelevantCapabilities(state.sourceCountry.region, state.targetCountry.region);
  }, [state.sourceCountry, state.targetCountry]);

  const corridorLabel = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return "";
    return `${state.sourceCountry.name} → ${state.targetCountry.name}`;
  }, [state.sourceCountry, state.targetCountry]);

  const strategy = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return null;
    return getBridgeStrategyByCountries(state.sourceCountry.code, state.targetCountry.code);
  }, [state.sourceCountry, state.targetCountry]);

  const primaryFocusAreas = useMemo(() => {
    return strategy?.primaryFocusAreas ?? [];
  }, [strategy]);

  const isMauritiusBridgeCandidate = useMemo(() => {
    if (!state.sourceCountry || !state.targetCountry) return false;
    return isMauritiusBridgeRecommended(
      state.sourceCountry.region,
      state.targetCountry.region,
      state.sourceCountry.frameworks,
      state.targetCountry.frameworks,
    );
  }, [state.sourceCountry, state.targetCountry]);

  const value: BridgeContextValue = {
    state,
    setSource,
    setTarget,
    clearBridge,
    corridorSummary,
    strategy,
    commonality,
    gapControls,
    relevantSidebarIds,
    relevantCapabilities,
    corridorLabel,
    countries: JURISDICTION_COUNTRIES,
    primaryFocusAreas,
    readiness,
    isLoadingReadiness,
    isMauritiusBridgeCandidate,
  };

  return <BridgeContext.Provider value={value}>{children}</BridgeContext.Provider>;
}

export function useBridge(): BridgeContextValue {
  const ctx = useContext(BridgeContext);
  if (!ctx) throw new Error("useBridge must be used within a BridgeProvider");
  return ctx;
}
