import { createContext, useContext, useState, useEffect, useCallback } from "react";

interface FocusModeContextType {
  focusMode: boolean;
  toggleFocusMode: () => void;
  setFocusMode: (enabled: boolean) => void;
}

const FocusModeContext = createContext<FocusModeContextType | undefined>(undefined);

const FOCUS_MODE_KEY = "halogate_focus_mode";

function getStoredFocusMode(): boolean {
  try {
    return localStorage.getItem(FOCUS_MODE_KEY) === "true";
  } catch {
    return false;
  }
}

export function FocusModeProvider({ children }: { children: React.ReactNode }) {
  const [focusMode, setFocusModeState] = useState<boolean>(getStoredFocusMode);

  useEffect(() => {
    const root = document.documentElement;
    if (focusMode) {
      root.classList.add("focus-mode");
    } else {
      root.classList.remove("focus-mode");
    }
  }, [focusMode]);

  const setFocusMode = useCallback((enabled: boolean) => {
    setFocusModeState(enabled);
    localStorage.setItem(FOCUS_MODE_KEY, String(enabled));
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode(!focusMode);
  }, [focusMode, setFocusMode]);

  return (
    <FocusModeContext.Provider value={{ focusMode, toggleFocusMode, setFocusMode }}>
      {children}
    </FocusModeContext.Provider>
  );
}

export function useFocusMode() {
  const context = useContext(FocusModeContext);
  if (!context) {
    throw new Error("useFocusMode must be used within a FocusModeProvider");
  }
  return context;
}
