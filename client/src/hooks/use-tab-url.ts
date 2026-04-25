import { useState, useCallback } from "react";

export function useTabUrl<T extends string>(
  basePath: string,
  defaultTab: T,
  validTabs: readonly T[],
  paramName: string = "tab",
): [T, (tab: string) => void] {
  function getInitialTab(): T {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get(paramName);
    if (raw && (validTabs as readonly string[]).includes(raw)) return raw as T;
    return defaultTab;
  }

  const [activeTab, setActiveTab] = useState<T>(getInitialTab);

  const handleTabChange = useCallback(
    (value: string) => {
      const tab = (validTabs as readonly string[]).includes(value) ? (value as T) : defaultTab;
      setActiveTab(tab);
      const url = tab === defaultTab ? basePath : `${basePath}?${paramName}=${tab}`;
      window.history.replaceState(null, "", url);
    },
    [basePath, defaultTab, validTabs, paramName],
  );

  return [activeTab, handleTabChange];
}
