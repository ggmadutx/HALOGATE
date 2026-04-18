import { Link, useLocation } from "wouter";

// Onboarding and Auditor Access were consolidated into the Client Health hub
// and now redirect to /partners/client-health, so we don't surface them as
// separate tabs (they would just bounce back to the active tab).
const CLIENT_HUB_TABS = [
  { id: "health", label: "Health Monitor", href: "/partners/client-health" },
  { id: "hipaa", label: "HIPAA Readiness", href: "/partners/hipaa-readiness" },
  { id: "anchoring", label: "Evidence Anchoring", href: "/partners/evidence-anchoring" },
] as const;

export function ClientHubTabs() {
  const [location] = useLocation();

  return (
    <div
      className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto"
      style={{ scrollbarWidth: "none" }}
      data-testid="client-hub-tabs"
    >
      <div className="flex items-center min-w-max px-4 lg:px-6">
        {CLIENT_HUB_TABS.map((tab) => {
          const isActive = location === tab.href || location.startsWith(tab.href + "/");
          return (
            <Link key={tab.id} href={tab.href}>
              <button
                data-testid={`tab-client-hub-${tab.id}`}
                className={[
                  "relative px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
