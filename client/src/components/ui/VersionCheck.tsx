import { useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

/**
 * VersionCheck Component
 * 
 * Monitors API version through periodic health checks (not fetch override).
 * When the browser tab has been open for extended periods and a new
 * backend version is deployed, this component detects the mismatch
 * and prompts the user to refresh.
 */

// The client version should match the API_VERSION in server/day2Operations.ts
const CLIENT_VERSION = "2.0.0";

export function VersionCheck() {
  const { toast } = useToast();
  const hasWarnedRef = useRef(false);
  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isVersionCompatible = useCallback((clientVersion: string, minVersion: string): boolean => {
    try {
      const clientParts = clientVersion.split(".").map(Number);
      const minParts = minVersion.split(".").map(Number);
      
      // Compare major.minor.patch semantically
      for (let i = 0; i < 3; i++) {
        const client = clientParts[i] || 0;
        const min = minParts[i] || 0;
        
        if (client < min) return false;
        if (client > min) return true;
      }
      return true; // Equal versions
    } catch {
      return true; // On parse error, assume compatible
    }
  }, []);

  const showVersionMismatchToast = useCallback(() => {
    if (hasWarnedRef.current) return;
    hasWarnedRef.current = true;
    
    toast({
      title: "New Version Available",
      description: (
        <div className="space-y-2">
          <p>A new version of Halogate is available. Please refresh to get the latest features and fixes.</p>
          <Button 
            size="sm" 
            onClick={() => window.location.reload()}
            data-testid="button-refresh-app"
          >
            Refresh Now
          </Button>
        </div>
      ),
      duration: 60000, // Show for 1 minute, then dismiss
    });
  }, [toast]);

  const checkVersionPeriodically = useCallback(async () => {
    if (hasWarnedRef.current) return;
    
    try {
      // Use a dedicated lightweight health check with no body parsing
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch("/api/health", { 
        method: "HEAD", // Lightweight check
        signal: controller.signal,
        credentials: "same-origin",
      });
      
      clearTimeout(timeoutId);
      
      const minCompatible = response.headers.get("X-Min-Compatible-Version");
      const upgradeRequired = response.headers.get("X-Upgrade-Required");
      
      if (upgradeRequired === "true") {
        showVersionMismatchToast();
        return;
      }
      
      if (minCompatible && !isVersionCompatible(CLIENT_VERSION, minCompatible)) {
        showVersionMismatchToast();
      }
    } catch {
      // Silently ignore - network errors are handled elsewhere
    }
  }, [isVersionCompatible, showVersionMismatchToast]);

  useEffect(() => {
    // Initial check after a short delay to not block app startup
    const initialTimeout = setTimeout(() => {
      checkVersionPeriodically();
    }, 3000);

    // Periodic version check (every 5 minutes)
    checkIntervalRef.current = setInterval(() => {
      checkVersionPeriodically();
    }, 5 * 60 * 1000);

    // Also check on visibility change (user returns to tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !hasWarnedRef.current) {
        checkVersionPeriodically();
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(initialTimeout);
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [checkVersionPeriodically]);

  return null; // This is a background component with no visible UI
}
