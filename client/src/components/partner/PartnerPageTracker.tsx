import { useEffect } from "react";
import { useLocation } from "wouter";
import { trackPartnerPageVisit } from "@/hooks/usePartnerArchetype";

export function PartnerPageTracker() {
  const [location] = useLocation();

  useEffect(() => {
    const basePath = location.split("?")[0];
    if (basePath.startsWith("/partners/")) {
      trackPartnerPageVisit(basePath);
    }
  }, [location]);

  return null;
}
