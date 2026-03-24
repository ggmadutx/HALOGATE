import { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Keyboard, Navigation, Zap, HelpCircle } from "lucide-react";

interface ShortcutCategory {
  name: string;
  icon: React.ElementType;
  shortcuts: {
    keys: string[];
    description: string;
  }[];
}

const shortcutCategories: ShortcutCategory[] = [
  {
    name: "Navigation",
    icon: Navigation,
    shortcuts: [
      { keys: ["g", "d"], description: "Go to Dashboard" },
      { keys: ["g", "p"], description: "Go to Policies" },
      { keys: ["g", "i"], description: "Go to Data Inventory" },
      { keys: ["g", "r"], description: "Go to DSARs" },
      { keys: ["g", "t"], description: "Go to Training" },
      { keys: ["g", "s"], description: "Go to Incidents" },
      { keys: ["g", "a"], description: "Go to Audit Workspace" },
      { keys: ["g", "e"], description: "Go to Evidence Hub" },
      { keys: ["g", "v"], description: "Go to Vendors" },
      { keys: ["g", "b"], description: "Go to Blockchain Hub" },
      { keys: ["g", "c"], description: "Go to Compliance Calendar" },
    ],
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
      { keys: ["⌘", "k"], description: "Open command palette" },
    ],
  },
];

const SEQUENCE_TIMEOUT = 1000;

export function KeyboardShortcuts() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [, setLocation] = useLocation();
  const sequenceRef = useRef<string[]>([]);
  const sequenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetSequence = useCallback(() => {
    sequenceRef.current = [];
    if (sequenceTimeoutRef.current) {
      clearTimeout(sequenceTimeoutRef.current);
      sequenceTimeoutRef.current = null;
    }
  }, []);

  const handleSequence = useCallback((key: string) => {
    sequenceRef.current.push(key);
    
    if (sequenceTimeoutRef.current) {
      clearTimeout(sequenceTimeoutRef.current);
    }
    
    sequenceTimeoutRef.current = setTimeout(resetSequence, SEQUENCE_TIMEOUT);

    const sequence = sequenceRef.current.join("");
    
    if (sequence === "gd") {
      resetSequence();
      setLocation("/dashboard");
      return true;
    }
    if (sequence === "gp") {
      resetSequence();
      setLocation("/policies");
      return true;
    }
    if (sequence === "gi") {
      resetSequence();
      setLocation("/data-inventory");
      return true;
    }
    if (sequence === "gr") {
      resetSequence();
      setLocation("/dsar");
      return true;
    }
    if (sequence === "gt") {
      resetSequence();
      setLocation("/training");
      return true;
    }
    if (sequence === "gs") {
      resetSequence();
      setLocation("/incident-hub");
      return true;
    }
    if (sequence === "ga") {
      resetSequence();
      setLocation("/audit-workspace-hub");
      return true;
    }
    if (sequence === "ge") {
      resetSequence();
      setLocation("/evidence-hub");
      return true;
    }
    if (sequence === "gv") {
      resetSequence();
      setLocation("/vendor-management");
      return true;
    }
    if (sequence === "gb") {
      resetSequence();
      setLocation("/blockchain-hub");
      return true;
    }
    if (sequence === "gc") {
      resetSequence();
      setLocation("/compliance-calendar");
      return true;
    }
    
    if (sequenceRef.current.length >= 2) {
      resetSequence();
    }
    
    return false;
  }, [resetSequence, setLocation]);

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

  return (
    <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-keyboard-shortcuts">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Navigate quickly using these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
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
                    <span className="text-sm text-muted-foreground">
                      {shortcut.description}
                    </span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((key, keyIdx) => (
                        <span key={keyIdx} className="flex items-center gap-1">
                          <Badge 
                            variant="outline" 
                            className="px-2 py-0.5 font-mono text-xs"
                          >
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
          Press <Badge variant="outline" className="px-1.5 py-0 font-mono text-xs mx-1">?</Badge> anytime to show this help
        </div>
      </DialogContent>
    </Dialog>
  );
}
