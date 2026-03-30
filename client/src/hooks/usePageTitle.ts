import { useEffect } from "react";
import { useLocation } from "wouter";
import { featureRegistry } from "@/lib/featureRegistry";
import { ALL_PAGES } from "@/lib/pageIndex";

type Portal = "customer" | "admin" | "partner" | "public";

function detectPortal(path: string): Portal {
  if (path.startsWith("/halogate-admin")) return "admin";
  if (path.startsWith("/partner")) return "partner";
  const publicPrefixes = [
    "/login", "/register", "/trust-center", "/verify", "/pricing",
    "/about", "/blog", "/insights", "/contact", "/request-demo",
    "/features", "/security-posture", "/compliance-scorecard",
    "/roi-calculator", "/product-tour", "/competitive-comparison",
    "/industry", "/demo", "/careers", "/terms", "/privacy-policy",
  ];
  if (publicPrefixes.some(p => path.startsWith(p))) return "public";
  return "customer";
}

const portalLabels: Record<Portal, string> = {
  customer: "Mission Control",
  admin: "Admin",
  partner: "Partners",
  public: "",
};

function findPageTitle(path: string): string | null {
  const basePath = path.split("?")[0];

  const feature = featureRegistry.find(f => f.url === basePath);
  if (feature) return feature.label;

  const page = ALL_PAGES.find(p => p.path === basePath);
  if (page) return page.title;

  return null;
}

export function usePageTitle(overrideTitle?: string) {
  const [location] = useLocation();

  useEffect(() => {
    const portal = detectPortal(location);
    const pageTitle = overrideTitle || findPageTitle(location);

    if (portal === "public") {
      if (pageTitle) {
        document.title = `${pageTitle} | HaloGate`;
      }
      return;
    }

    const portalLabel = portalLabels[portal];
    if (pageTitle) {
      document.title = `${pageTitle} | ${portalLabel} | HaloGate`;
    } else {
      document.title = `${portalLabel} | HaloGate`;
    }
  }, [location, overrideTitle]);
}
