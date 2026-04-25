import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

type Theme = "light" | "dark";

interface UserPreferences {
  id: number;
  userId: string;
  theme: Theme | null;
  completedTours: string[];
  recentCommands: { id: string; query: string; timestamp: number }[];
  createdAt: string;
  updatedAt: string;
}

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): Theme {
  if (typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

function getStoredTheme(): Theme | null {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("theme") as Theme | null;
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  }
  return null;
}

function setStoredTheme(theme: Theme): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("theme", theme);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = !!user;

  const [theme, setThemeState] = useState<Theme>(() => {
    return getStoredTheme() || getSystemTheme();
  });

  const { data: preferences } = useQuery<UserPreferences | null>({
    queryKey: ["/api/user/preferences"],
    enabled: isAuthenticated && !isAuthLoading,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (newTheme: Theme) => {
      return apiRequest("PATCH", "/api/user/preferences", { theme: newTheme });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
    },
  });

  useEffect(() => {
    if (preferences?.theme) {
      setThemeState(preferences.theme);
      setStoredTheme(preferences.theme);
    }
  }, [preferences?.theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);
      setStoredTheme(newTheme);

      if (isAuthenticated) {
        updatePreferencesMutation.mutate(newTheme);
      }
    },
    [isAuthenticated, updatePreferencesMutation],
  );

  const toggleTheme = useCallback(() => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
