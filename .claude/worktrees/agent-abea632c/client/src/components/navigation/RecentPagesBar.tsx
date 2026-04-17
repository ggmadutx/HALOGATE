import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getPageByPath, detectCurrentPortal,
  type PortalType,
} from "@/lib/pageIndex";

const RECENT_PAGES_KEY = "halogate_recent_pages";

interface RecentPage {
  path: string;
  title: string;
  timestamp: number;
  portal: PortalType;
}

function getRecentPages(portal?: PortalType): RecentPage[] {
  try {
    const all: RecentPage[] = JSON.parse(localStorage.getItem(RECENT_PAGES_KEY) || "[]");
    if (portal) return all.filter((p) => p.portal === portal);
    return all;
  } catch {
    return [];
  }
}

interface RecentPagesBarProps {
  className?: string;
  maxItems?: number;
  portal?: PortalType;
}

export function RecentPagesBar({ className, maxItems = 5, portal }: RecentPagesBarProps) {
  const [location, setLocation] = useLocation();
  const [visible, setVisible] = useState(true);

  const effectivePortal = portal || detectCurrentPortal(location);

  const recentPages = useMemo(() => {
    return getRecentPages(effectivePortal)
      .filter((p) => p.path !== location)
      .slice(0, maxItems);
  }, [location, effectivePortal, maxItems]);

  if (!visible || recentPages.length === 0) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-4 py-1.5 bg-muted/30 border-b text-xs overflow-x-auto",
        className
      )}
      data-testid="bar-recent-pages"
    >
      <div className="flex items-center gap-1 text-muted-foreground shrink-0">
        <Clock className="h-3 w-3" />
        <span className="font-medium">Recent</span>
      </div>
      <div className="flex items-center gap-1 overflow-x-auto">
        {recentPages.map((page, i) => {
          const pageEntry = getPageByPath(page.path);
          const Icon = pageEntry?.icon;
          return (
            <button
              key={page.path}
              onClick={() => setLocation(page.path)}
              className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted transition-colors shrink-0 text-muted-foreground hover:text-foreground"
              data-testid={`link-recent-${page.path.replace(/\//g, "-")}`}
            >
              {Icon && <Icon className="h-3 w-3" />}
              <span className="truncate max-w-[120px]">{page.title}</span>
            </button>
          );
        })}
      </div>
      <button
        onClick={() => setVisible(false)}
        className="ml-auto shrink-0 p-0.5 rounded hover:bg-muted text-muted-foreground"
        aria-label="Hide recent pages"
        data-testid="button-hide-recent"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
