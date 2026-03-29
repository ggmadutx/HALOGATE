import { useEffect } from "react";
import { useLocation } from "wouter";
import { trackAdminPageVisit } from "@/hooks/useAdminArchetype";

export function AdminPageTracker() {
  const [location] = useLocation();

  useEffect(() => {
    const basePath = location.split("?")[0];
    if (basePath.startsWith("/halogate-admin")) {
      trackAdminPageVisit(basePath);
    }
  }, [location]);

  return null;
}
