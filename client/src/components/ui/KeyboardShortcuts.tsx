import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Keyboard, Navigation, Zap, HelpCircle, Layers } from "lucide-react";
import { detectCurrentPortal, type PortalType } from "@/lib/pageIndex";

interface ShortcutCategory {
  name: string;
  icon: React.ElementType;
  shortcuts: {
    keys: string[];
    description: string;
  }[];
}

interface NavigationSequence {
  keys: string;
  path: string;
  description: string;
  portal: PortalType;
}

const navigationSequences: NavigationSequence[] = [
  { keys: "gd", path: "/dashboard", description: "Go to Dashboard", portal: "customer" },
  { keys: "gp", path: "/policies", description: "Go to Policies", portal: "customer" },
  { keys: "gi", path: "/data-inventory", description: "Go to Data Inventory", portal: "customer" },
  { keys: "gr", path: "/dsar", description: "Go to DSARs", portal: "customer" },
  { keys: "gt", path: "/training", description: "Go to Training", portal: "customer" },
  { keys: "gs", path: "/incident-hub", description: "Go to Incidents", portal: "customer" },
  {
    keys: "ga",
    path: "/evidence-hub?tab=audit-overview",
    description: "Go to Evidence & Audit",
    portal: "customer",
  },
  { keys: "ge", path: "/evidence-hub", description: "Go to Evidence Hub", portal: "customer" },
  { keys: "gv", path: "/vendor-management", description: "Go to Vendors", portal: "customer" },
  {
    keys: "gb",
    path: "/evidence-hub?tab=blockchain-verification",
    description: "Go to Blockchain Verification",
    portal: "customer",
  },
  {
    keys: "gc",
    path: "/compliance-calendar",
    description: "Go to Compliance Calendar",
    portal: "customer",
  },

  { keys: "gd", path: "/griot-admin", description: "Go to Admin Dashboard", portal: "admin" },
  { keys: "gf", path: "/griot-admin/frameworks", description: "Go to Frameworks", portal: "admin" },
  {
    keys: "gc",
    path: "/griot-admin/controls-library",
    description: "Go to Controls",
    portal: "admin",
  },
  { keys: "gp", path: "/griot-admin/policies", description: "Go to Policies", portal: "admin" },
  {
    keys: "gr",
    path: "/griot-admin/risk-register",
    description: "Go to Risk Register",
    portal: "admin",
  },
  { keys: "ga", path: "/griot-admin/audit-log", description: "Go to Audit Log", portal: "admin" },
  { keys: "ge", path: "/griot-admin/pre-flight", description: "Go to Pre-Flight", portal: "admin" },
  { keys: "go", path: "/griot-admin/ops-center", description: "Go to Ops Center", portal: "admin" },
  { keys: "gs", path: "/griot-admin/settings", description: "Go to Settings", portal: "admin" },
  { keys: "gm", path: "/griot-admin/partners", description: "Go to Partners", portal: "admin" },

  {
    keys: "gd",
    path: "/partners/portal",
    description: "Go to Partner Dashboard",
    portal: "partner",
  },
  { keys: "gc", path: "/partners/clients", description: "Go to Clients", portal: "partner" },
  { keys: "go", path: "/partners/onboarding", description: "Go to Onboarding", portal: "partner" },
  {
    keys: "gh",
    path: "/partners/client-health",
    description: "Go to Client Health",
    portal: "partner",
  },
  {
    keys: "gr",
    path: "/partners/profitability",
    description: "Go to Profitability",
    portal: "partner",
  },
  {
    keys: "gk",
    path: "/partners/commissions",
    description: "Go to Commissions",
    portal: "partner",
  },
  {
    keys: "gs",
    path: "/partners/submit-client",
    description: "Go to Submit Client",
    portal: "partner",
  },
  {
    keys: "ge",
    path: "/partners/evidence-anchoring",
    description: "Go to Evidence Anchoring",
    portal: "partner",
  },
];

function getShortcutCategories(portal: PortalType): ShortcutCategory[] {
  const portalSequences = navigationSequences.filter((s) => s.portal === portal);

  return [
    {
      name: "Navigation",
      icon: Navigation,
      shortcuts: portalSequences.map((s) => ({
        keys: s.keys.split(""),
        description: s.description,
      })),
    },
    {
      name: "Actions",
      icon: Zap,
      shortcuts: [
        { keys: ["n"], description: "New (context-aware)" },
        { keys: ["e"], description: "Edit current item" },
        { keys: ["s"], description: "Save" },
      ],
    },
    {
      name: "General",
      icon: HelpCircle,
      shortcuts: [
        { keys: ["?"], description: "Show keyboard shortcuts" },
        { keys: ["Esc"], description: "Close modals / Cancel" },
        { keys: ["⌘", "K"], description: "Open command palette" },
        { keys: ["⌘", "B"], description: "Toggle sidebar" },
      ],
    },
  ];
}

const portalLabels: Record<PortalType, string> = {
  admin: "Admin Portal",
  partner: "Partner Portal",
  customer: "Mission Control",
};

const SEQUENCE_TIMEOUT = 1000;

export function KeyboardShortcuts() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const sequenceRef = useRef<string[]>([]);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentPortal = detectCurrentPortal(location);

  const resetSequence = useCallback(() => {
    sequenceRef.current = [];
    if (sequenceTimeoutRef.current) {
      clearTimeout(sequenceTimeoutRef.current);
      sequenceTimeoutRef.current = null;
    }
  }, []);

  const portalSequences = useMemo(
    () => navigationSequences.filter((s) => s.portal === currentPortal),
    [currentPortal],
  );

  const handleSequence = useCallback(
    (key: string) => {
      sequenceRef.current.push(key);

      if (sequenceTimeoutRef.current) {
        clearTimeout(sequenceTimeoutRef.current);
      }

      sequenceTimeoutRef.current = setTimeout(resetSequence, SEQUENCE_TIMEOUT);

      const sequence = sequenceRef.current.join("");

      const match = portalSequences.find((s) => s.keys === sequence);
      if (match) {
        resetSequence();
        setLocation(match.path);
        return true;
      }

      if (sequenceRef.current.length >= 2) {
        resetSequence();
      }

      return false;
    },
    [resetSequence, setLocation, portalSequences],
  );

  const dispatchShortcutEvent = useCallback((action: string) => {
    window.dispatchEvent(new CustomEvent("keyboard-shortcut", { detail: { action } }));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputFocused =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.closest("[role='textbox']");

      if (e.key === "Escape") {
        if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
          return;
        }
        dispatchShortcutEvent("escape");
        return;
      }

      if (isInputFocused) return;

      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setHelpOpen(true);
        return;
      }

      if (e.key === "g" || sequenceRef.current[0] === "g") {
        if (handleSequence(e.key)) {
          e.preventDefault();
          return;
        }
        if (e.key === "g") {
          e.preventDefault();
          return;
        }
      }

      if (e.key === "n" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        dispatchShortcutEvent("new");
        return;
      }

      if (e.key === "e" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        dispatchShortcutEvent("edit");
        return;
      }

      if (e.key === "s" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        dispatchShortcutEvent("save");
        return;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (sequenceTimeoutRef.current) {
        clearTimeout(sequenceTimeoutRef.current);
      }
    };
  }, [helpOpen, handleSequence, dispatchShortcutEvent]);

  const shortcutCategories = getShortcutCategories(currentPortal);

  return (
    <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-keyboard-shortcuts">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5" />
            {portalLabels[currentPortal]} shortcuts
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto">
          {shortcutCategories.map((category) => (
            <div key={category.name}>
              <div className="flex items-center gap-2 mb-3">
                <category.icon className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium text-sm">{category.name}</h3>
              </div>
              <div className="space-y-2">
                {category.shortcuts.map((shortcut, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-1.5"
                    data-testid={`shortcut-${category.name.toLowerCase()}-${idx}`}
                  >
                    <span className="text-sm text-muted-foreground">{shortcut.description}</span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, keyIdx) => (
                        <span key={keyIdx} className="flex items-center gap-1">
                          <Badge variant="outline" className="px-2 py-0.5 font-mono text-xs">
                            {key}
                          </Badge>
                          {keyIdx < shortcut.keys.length - 1 && (
                            <span className="text-muted-foreground text-xs">then</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          Press{" "}
          <Badge variant="outline" className="px-1.5 py-0 font-mono text-xs mx-1">
            ?
          </Badge>{" "}
          anytime to show this help
        </div>
      </DialogContent>
    </Dialog>
  );
}
