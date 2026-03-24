import { useState, useEffect, useCallback, useMemo } from "react";
import {
  featureRegistry,
  getFeaturesByDomain,
  getFeaturesByCluster,
  type FeatureDomain,
  type FeatureCluster,
} from "@/lib/featureRegistry";

const USAGE_KEY = "featureUsageCount";
const RECENT_KEY = "recentlyAccessedFeatures";

function readUsageData(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(USAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function useFeatureProgress() {
  const [usageData, setUsageData] = useState<Record<string, number>>(readUsageData);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === USAGE_KEY || e.key === RECENT_KEY) {
        setUsageData(readUsageData());
      }
    };

    const poll = setInterval(() => {
      const fresh = readUsageData();
      setUsageData(prev => {
        const prevKeys = Object.keys(prev);
        const freshKeys = Object.keys(fresh);
        if (prevKeys.length !== freshKeys.length) return fresh;
        for (const k of freshKeys) {
          if (prev[k] !== fresh[k]) return fresh;
        }
        return prev;
      });
    }, 5000);

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(poll);
    };
  }, []);

  const exploredSet = useMemo(() => {
    const set = new Set<string>();
    for (const [featureId, count] of Object.entries(usageData)) {
      if (count > 0) set.add(featureId);
    }
    return set;
  }, [usageData]);

  const isFeatureExplored = useCallback(
    (featureId: string) => exploredSet.has(featureId),
    [exploredSet]
  );

  const getClusterProgress = useCallback(
    (clusterId: FeatureCluster) => {
      const features = getFeaturesByCluster(clusterId);
      const explored = features.filter((f) => exploredSet.has(f.id)).length;
      return { explored, total: features.length };
    },
    [exploredSet]
  );

  const getDomainProgress = useCallback(
    (domainId: FeatureDomain) => {
      const features = getFeaturesByDomain(domainId);
      const explored = features.filter((f) => exploredSet.has(f.id)).length;
      return { explored, total: features.length };
    },
    [exploredSet]
  );

  const getTotalProgress = useCallback(() => {
    const nonSystem = featureRegistry.filter(
      (f) => f.domain !== "system_services"
    );
    const explored = nonSystem.filter((f) => exploredSet.has(f.id)).length;
    return { explored, total: nonSystem.length };
  }, [exploredSet]);

  return {
    isFeatureExplored,
    getClusterProgress,
    getDomainProgress,
    getTotalProgress,
    exploredCount: exploredSet.size,
  };
}
