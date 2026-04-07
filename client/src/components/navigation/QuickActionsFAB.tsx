import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Plus,
  AlertTriangle,
  Users,
  FileCheck,
  X,
  Shield,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

const quickActions = [
  {
    id: "report-incident",
    label: "Report Incident",
    href: "/incident-hub",
    icon: AlertTriangle,
    color: "bg-red-500 hover:bg-red-600 text-white",
  },
  {
    id: "create-dsar",
    label: "New DSAR",
    href: "/sovereign/rights",
    icon: Users,
    color: "bg-blue-500 hover:bg-blue-600 text-white",
  },
  {
    id: "submit-evidence",
    label: "Submit Evidence",
    href: "/evidence-hub",
    icon: FileCheck,
    color: "bg-emerald-500 hover:bg-emerald-600 text-white",
  },
  {
    id: "create-policy",
    label: "New Policy",
    href: "/policies",
    icon: FileText,
    color: "bg-violet-500 hover:bg-violet-600 text-white",
  },
  {
    id: "start-assessment",
    label: "Start Assessment",
    href: "/pia",
    icon: Shield,
    color: "bg-amber-500 hover:bg-amber-600 text-white",
  },
];

export function QuickActionsFAB() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-end gap-3" data-testid="quick-actions-fab">
      {quickActions.map((action, index) => {
        const Icon = action.icon;
        return (
          <div
            key={action.id}
            className={cn(
              "transition-all duration-200 ease-out",
              isOpen
                ? "opacity-100 translate-y-0 scale-100"
                : "opacity-0 translate-y-4 scale-75 pointer-events-none"
            )}
            style={{ transitionDelay: isOpen ? `${index * 50}ms` : "0ms" }}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={action.href}
                  onClick={() => setIsOpen(false)}
                  aria-label={action.label}
                  className={cn(
                    "inline-flex items-center justify-center h-11 w-11 rounded-full shadow-lg",
                    action.color
                  )}
                  data-testid={`fab-${action.id}`}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="left">{action.label}</TooltipContent>
            </Tooltip>
          </div>
        );
      })}

      <Button
        size="icon"
        className={cn(
          "h-14 w-14 rounded-full shadow-xl transition-all duration-300",
          isOpen
            ? "bg-muted-foreground hover:bg-muted-foreground/90 rotate-45"
            : "bg-primary hover:bg-primary/90"
        )}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close quick actions" : "Open quick actions"}
        aria-expanded={isOpen}
        data-testid="fab-toggle"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
      </Button>
    </div>
  );
}
