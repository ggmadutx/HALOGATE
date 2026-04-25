import * as React from "react";
import { useMissionControlPreferences } from "./useMissionControlPreferences";

interface AccessibilityContextType {
  reducedMotion: boolean;
  highContrast: boolean;
  toggleReducedMotion: () => void;
  toggleHighContrast: () => void;
}

const AccessibilityContext = React.createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { preferences, toggleAccessibilityPreference } = useMissionControlPreferences();

  // Combine user preference with system preference as fallback
  const [systemReducedMotion, setSystemReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mediaQuery.matches);

    const listener = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  const reducedMotion = preferences.reducedMotion ?? systemReducedMotion;
  const highContrast = preferences.highContrast ?? false;

  const toggleReducedMotion = React.useCallback(() => {
    toggleAccessibilityPreference("reducedMotion");
  }, [toggleAccessibilityPreference]);

  const toggleHighContrast = React.useCallback(() => {
    toggleAccessibilityPreference("highContrast");
  }, [toggleAccessibilityPreference]);

  // Apply classes to document element for global CSS targeting
  React.useEffect(() => {
    const root = window.document.documentElement;
    if (reducedMotion) {
      root.classList.add("reduced-motion");
    } else {
      root.classList.remove("reduced-motion");
    }

    if (highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }
  }, [reducedMotion, highContrast]);

  const value = React.useMemo(
    () => ({
      reducedMotion,
      highContrast,
      toggleReducedMotion,
      toggleHighContrast,
    }),
    [reducedMotion, highContrast, toggleReducedMotion, toggleHighContrast],
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility() {
  const context = React.useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}
