import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface DemoReconnectionState {
  demoReconnecting: boolean;
  demoExpired: boolean;
  clearDemoExpired: () => void;
}

/**
 * Handles automatic demo session reconnection from a saved token.
 * Extracted from App.tsx to isolate the demo token lifecycle.
 */
export function useDemoReconnection(): DemoReconnectionState {
  const { isLoading, isAuthenticated } = useAuth();
  const [demoReconnecting, setDemoReconnecting] = useState(false);
  const [demoExpired, setDemoExpired] = useState(false);
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (isLoading || isAuthenticated || attemptedRef.current) return;
    const savedToken = localStorage.getItem("halogate_demo_token");
    if (!savedToken) return;

    attemptedRef.current = true;
    setDemoReconnecting(true);

    (async () => {
      try {
        await apiRequest("POST", `/api/demo-access/enter/${savedToken}`);
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      } catch {
        localStorage.removeItem("halogate_demo_token");
        setDemoExpired(true);
      } finally {
        setDemoReconnecting(false);
      }
    })();
  }, [isLoading, isAuthenticated]);

  return {
    demoReconnecting,
    demoExpired,
    clearDemoExpired: () => setDemoExpired(false),
  };
}
