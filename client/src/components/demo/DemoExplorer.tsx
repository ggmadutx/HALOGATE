import { useState } from "react";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Compass,
  X,
  Shield,
  FileText,
  AlertTriangle,
  BookOpen,
  LayoutDashboard,
  ClipboardCheck,
  Database,
  Building2,
  Siren,
  Users,
  ChevronUp,
  ChevronDown,
  Sparkles,
} from "lucide-react";

interface DemoExplorerProps {
  demoLabel?: string;
  demoScenario?: string | null;
  demoScenarioMeta?: {
    scenario: string;
    name: string;
    description: string;
    orgName: string;
    sampleData: {
      frameworks: string[];
      policies: number;
      risks: number;
      vendors: number;
      assets: number;
      incidents: number;
    };
  } | null;
}

const navGroups = [
  {
    category: "Compliance & Governance",
    items: [
      { title: "Mission Control", path: "/mission-control", icon: LayoutDashboard },
      { title: "Compliance Dashboard", path: "/compliance", icon: Shield },
      { title: "Controls Library", path: "/controls", icon: BookOpen },
      { title: "Risk Register", path: "/risk-register", icon: AlertTriangle },
    ],
  },
  {
    category: "Policy & Documents",
    items: [
      { title: "Policy Library", path: "/policies", icon: FileText },
      { title: "Audit Reports", path: "/audit-trail", icon: ClipboardCheck },
      { title: "Data Inventory", path: "/data-inventory", icon: Database },
    ],
  },
  {
    category: "Operations",
    items: [
      { title: "Vendor Management", path: "/vendors", icon: Building2 },
      { title: "Incident Response", path: "/incident-response", icon: Siren },
      { title: "DSAR Automation", path: "/dsar", icon: Users },
    ],
  },
];

export function DemoExplorer({ demoLabel, demoScenario, demoScenarioMeta }: DemoExplorerProps) {
  const [showWelcome, setShowWelcome] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);

  const handleDismissWelcome = () => {
    setShowWelcome(false);
  };

  return (
    <>
      <Dialog
        open={showWelcome}
        onOpenChange={(open) => {
          if (!open) handleDismissWelcome();
        }}
      >
        <DialogContent data-testid="demo-welcome-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Welcome to HALOGATE
            </DialogTitle>
            <DialogDescription>
              {demoLabel
                ? `You're exploring as ${demoLabel}`
                : "You're exploring the platform in demo mode"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {demoScenarioMeta ? (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">{demoScenarioMeta.name}</p>
                  <p className="text-sm text-muted-foreground">{demoScenarioMeta.description}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    What's included
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.frameworks.length} Frameworks</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.policies} Policies</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.risks} Risks</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.vendors} Vendors</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Database className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.assets} Assets</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Siren className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{demoScenarioMeta.sampleData.incidents} Incidents</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Explore the full platform with sample data. Navigate through compliance dashboards,
                policy libraries, risk registers, and more to see how HALOGATE can help your
                organization.
              </p>
            )}
          </div>

          <Button
            onClick={handleDismissWelcome}
            className="w-full"
            data-testid="button-start-exploring"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Start Exploring
          </Button>
        </DialogContent>
      </Dialog>

      <div className="fixed bottom-4 right-4 z-50" data-testid="demo-explorer-container">
        {panelOpen && (
          <Card className="w-80 mb-2 overflow-visible" data-testid="demo-explorer-panel">
            <div className="flex items-center justify-between gap-2 p-3 border-b">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Explorer</span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setPanelOpen(false)}
                data-testid="button-close-explorer"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            {demoScenarioMeta && (
              <div className="p-3 border-b space-y-2">
                <p className="text-xs font-medium">{demoScenarioMeta.name}</p>
                <div className="flex flex-wrap gap-1">
                  {demoScenarioMeta.sampleData.frameworks.slice(0, 4).map((fw) => (
                    <Badge key={fw} variant="secondary" className="text-xs">
                      {fw}
                    </Badge>
                  ))}
                  {demoScenarioMeta.sampleData.frameworks.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{demoScenarioMeta.sampleData.frameworks.length - 4}
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>{demoScenarioMeta.sampleData.policies} policies</span>
                  <span>{demoScenarioMeta.sampleData.risks} risks</span>
                  <span>{demoScenarioMeta.sampleData.vendors} vendors</span>
                </div>
              </div>
            )}

            <div className="max-h-72 overflow-y-auto p-2 space-y-3">
              {navGroups.map((group) => (
                <div key={group.category} className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground px-2 py-1">
                    {group.category}
                  </p>
                  {group.items.map((item) => (
                    <Link key={item.path} href={item.path}>
                      <button
                        className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover-elevate active-elevate-2 text-left"
                        onClick={() => setPanelOpen(false)}
                        data-testid={`link-explorer-${item.path.replace("/", "")}`}
                      >
                        <item.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span>{item.title}</span>
                      </button>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </Card>
        )}

        <Button
          size="icon"
          variant="default"
          className="rounded-full shadow-lg"
          onClick={() => setPanelOpen(!panelOpen)}
          data-testid="button-toggle-explorer"
        >
          {panelOpen ? <ChevronDown className="h-4 w-4" /> : <Compass className="h-4 w-4" />}
        </Button>
      </div>
    </>
  );
}
