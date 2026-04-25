import { useEffect } from "react";
import { useLocation } from "wouter";
import { featureRegistry } from "@/lib/featureRegistry";
import { ALL_PAGES } from "@/lib/pageIndex";

type Portal = "customer" | "admin" | "partner" | "public";

function detectPortal(path: string): Portal {
  if (path.startsWith("/halogate-admin")) return "admin";
  if (path.startsWith("/partners")) return "partner";
  const publicPrefixes = [
    "/login",
    "/register",
    "/trust-center",
    "/verify",
    "/pricing",
    "/about",
    "/blog",
    "/insights",
    "/contact",
    "/request-demo",
    "/features",
    "/security-posture",
    "/compliance-scorecard",
    "/roi-calculator",
    "/product-tour",
    "/competitive-comparison",
    "/industry",
    "/demo",
    "/careers",
    "/terms",
    "/privacy-policy",
  ];
  if (publicPrefixes.some((p) => path.startsWith(p))) return "public";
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

  const feature = featureRegistry.find((f) => f.url === basePath);
  if (feature) return feature.title;

  const page = ALL_PAGES.find((p) => p.path === basePath);
  if (page) return page.title;

  return null;
}

function findPageDescription(path: string): string | null {
  const basePath = path.split("?")[0];
  const page = ALL_PAGES.find((p) => p.path === basePath);
  return page?.description || null;
}

function setMetaTag(name: string, content: string) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute("name", name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export function usePageTitle(overrideTitle?: string) {
  const [location] = useLocation();

  useEffect(() => {
    const portal = detectPortal(location);
    const pageTitle = overrideTitle || findPageTitle(location);
    const description = findPageDescription(location);

    if (portal === "public") {
      if (pageTitle) {
        document.title = `${pageTitle} | Halogate`;
      }
    } else {
      const portalLabel = portalLabels[portal];
      if (pageTitle) {
        document.title = `${pageTitle} | ${portalLabel} | Halogate`;
      } else {
        document.title = `${portalLabel} | Halogate`;
      }
    }

    if (description) {
      setMetaTag("description", description);
    }
  }, [location, overrideTitle]);
}
