import { useEffect } from "react";
import { useLocation } from "wouter";

export function usePageTracking() {
  const [location] = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/public/analytics/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: location,
        referrer: document.referrer,
        title: document.title,
      }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [location]);
}
