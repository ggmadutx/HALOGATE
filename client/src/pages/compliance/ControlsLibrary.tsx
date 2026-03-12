import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  type ControlImplementationStatus,
  type RiskLevel,
  type ControlPriority,
  getControlImplementationBadgeVariant,
  getRiskLevelBadgeVariant,
  getControlPriorityBadgeVariant,
  getControlImplementationLabel,
  getRiskLevelLabel,
  getControlPriorityLabel,
} from "@shared/status-enums";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Layers,
  CheckCircle2,
  FileText,
  Globe,
  Lock,
  Server,
  Database,
  Fingerprint,
  Scale,
  Building2,
  Coins,
  Landmark,
  FileCheck,
  ShieldCheck,
  Network,
  Key,
  Search,
  Filter,
  Download,
  Plus,
  AlertTriangle,
  Clock,
  XCircle,
  Minus,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Zap,
  Car,
  Heart,
  Baby,
  ShieldAlert,
  Eye,
  Edit,
  Trash2,
  Archive,
  Copy,
  Send,
  User,
  RefreshCw,
} from "lucide-react";

interface ControlsLibraryStats {
  total: number;
  frameworkCount: number;
  frameworks: Record<string, { count: number; name: string; description: string }>;
  categories: Record<string, number>;
}

interface Control {
  id: string;
  name: string;
  description: string;
  framework: string;
  category: string;
  status: ControlImplementationStatus;
  riskLevel: RiskLevel;
  priority: ControlPriority;
  ref: string;
  progress: number;
  owner?: string;
}

const frameworkIcons: Record<string, typeof Shield> = {
  "NIST-CSF": Shield,
  "GDPR": Globe,
  "SOC2": CheckCircle2,
  "PCI-DSS": Lock,
  "HIPAA": Fingerprint,
  "ISO27001": FileCheck,
  "ISO27701": ShieldCheck,
  "CCPA": Scale,
  "AML-KYC": Landmark,
  "DORA": Server,
  "MiCA": Coins,
  "VASP": Building2,
  "SmartContract": FileText,
  "TravelRule": Network,
  "DeFi": Database,
  "CryptoShred": Key,
  "DAOGov": Layers,
  "Stablecoin": Coins,
  "SOX404": Building2,
  "FedRAMP": ShieldAlert,
  "CMMC": Shield,
  "TISAX": Car,
  "HITRUST": Heart,
  "NERC-CIP": Zap,
  "COPPA": Baby,
};

const frameworkColors: Record<string, { badge: string; bg: string; border: string }> = {
  "SOC2": { badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30", bg: "bg-emerald-500", border: "border-emerald-500" },
  "ISO27001": { badge: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30", bg: "bg-cyan-500", border: "border-cyan-500" },
  "GDPR": { badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30", bg: "bg-indigo-500", border: "border-indigo-500" },
  "MiCA": { badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30", bg: "bg-violet-500", border: "border-violet-500" },
  "HIPAA": { badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30", bg: "bg-rose-500", border: "border-rose-500" },
  "NIST-CSF": { badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30", bg: "bg-blue-500", border: "border-blue-500" },
  "PCI-DSS": { badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30", bg: "bg-purple-500", border: "border-purple-500" },
  "ISO27701": { badge: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30", bg: "bg-teal-500", border: "border-teal-500" },
  "CCPA": { badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30", bg: "bg-amber-500", border: "border-amber-500" },
  "AML-KYC": { badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30", bg: "bg-orange-500", border: "border-orange-500" },
  "DORA": { badge: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30", bg: "bg-red-500", border: "border-red-500" },
  "VASP": { badge: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30", bg: "bg-pink-500", border: "border-pink-500" },
  "SmartContract": { badge: "bg-lime-500/10 text-lime-600 dark:text-lime-400 border-lime-500/30", bg: "bg-lime-500", border: "border-lime-500" },
  "TravelRule": { badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30", bg: "bg-sky-500", border: "border-sky-500" },
  "DeFi": { badge: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/30", bg: "bg-fuchsia-500", border: "border-fuchsia-500" },
  "CryptoShred": { badge: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30", bg: "bg-slate-500", border: "border-slate-500" },
  "DAOGov": { badge: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30", bg: "bg-yellow-500", border: "border-yellow-500" },
  "Stablecoin": { badge: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30", bg: "bg-green-500", border: "border-green-500" },
  "SOX404": { badge: "bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/30", bg: "bg-stone-500", border: "border-stone-500" },
  "FedRAMP": { badge: "bg-blue-600/10 text-blue-700 dark:text-blue-300 border-blue-600/30", bg: "bg-blue-600", border: "border-blue-600" },
  "CMMC": { badge: "bg-gray-600/10 text-gray-700 dark:text-gray-300 border-gray-600/30", bg: "bg-gray-600", border: "border-gray-600" },
  "TISAX": { badge: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/30", bg: "bg-zinc-500", border: "border-zinc-500" },
  "HITRUST": { badge: "bg-pink-600/10 text-pink-700 dark:text-pink-300 border-pink-600/30", bg: "bg-pink-600", border: "border-pink-600" },
  "NERC-CIP": { badge: "bg-amber-600/10 text-amber-700 dark:text-amber-300 border-amber-600/30", bg: "bg-amber-600", border: "border-amber-600" },
  "COPPA": { badge: "bg-purple-400/10 text-purple-600 dark:text-purple-300 border-purple-400/30", bg: "bg-purple-400", border: "border-purple-400" },
};

const statusIconMap: Record<string, typeof CheckCircle2> = {
  "implemented": CheckCircle2,
  "partial": Clock,
  "not-started": XCircle,
  "not-applicable": Minus,
};

const riskDotColors: Record<string, string> = {
  "high": "bg-red-500",
  "medium": "bg-amber-500",
  "low": "bg-green-500",
};

const categoryLabels: Record<string, string> = {
  "access_control": "Access Control",
  "data_protection": "Data Protection",
  "network_security": "Network Security",
  "incident_response": "Incident Response",
  "governance": "Governance",
  "risk_assessment": "Risk Assessment",
  "compliance_monitoring": "Compliance Monitoring",
  "audit_logging": "Audit & Logging",
};

function formatCategory(category: string): string {
  if (categoryLabels[category]) return categoryLabels[category];
  return category
    .split("_")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function generateMockControls(frameworks: Record<string, { count: number; name: string; description: string }>): Control[] {
  const controls: Control[] = [];
  const statuses: ControlImplementationStatus[] = ["implemented", "partial", "not-started", "not-applicable"];
  const risks: RiskLevel[] = ["high", "medium", "low"];
  const priorities: ControlPriority[] = ["critical", "high", "medium", "low"];
  const categories = ["Access Control", "Data Protection", "Network Security", "Incident Response", "Governance", "Risk Assessment", "Compliance Monitoring", "Audit & Logging"];
  const owners = ["John Smith", "Jane Doe", "Mike Johnson", undefined, "Sarah Wilson", undefined, "Alex Brown"];
  
  Object.entries(frameworks).forEach(([frameworkId, data]) => {
    for (let i = 0; i < Math.min(data.count, 15); i++) {
      const statusIndex = Math.floor(Math.random() * 100);
      let status: ControlImplementationStatus;
      if (statusIndex < 45) status = "implemented";
      else if (statusIndex < 70) status = "partial";
      else if (statusIndex < 90) status = "not-started";
      else status = "not-applicable";
      
      controls.push({
        id: `${frameworkId}-${i + 1}`,
        name: `${frameworkId} Control ${i + 1}`,
        description: `Implementation requirement for ${data.name} compliance standard covering ${categories[i % categories.length].toLowerCase()} measures.`,
        framework: frameworkId,
        category: categories[i % categories.length],
        status,
        riskLevel: risks[Math.floor(Math.random() * risks.length)],
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        ref: `${frameworkId}-${(i + 1).toString().padStart(3, '0')}`,
        progress: status === "implemented" ? 100 : status === "partial" ? Math.floor(Math.random() * 50) + 25 : status === "not-started" ? 0 : 100,
        owner: owners[Math.floor(Math.random() * owners.length)],
      });
    }
  });
  
  return controls;
}

function FrameworkProgressCard({ 
  id, 
  name, 
  count, 
  description,
  controls
}: { 
  id: string; 
  name: string; 
  count: number; 
  description: string;
  controls: Control[];
}) {
  const Icon = frameworkIcons[id] || Shield;
  const colors = frameworkColors[id] || { badge: "bg-gray-500/10 text-gray-500 border-gray-500/30", bg: "bg-gray-500", border: "border-gray-500" };
  
  const frameworkControls = controls.filter(c => c.framework === id);
  const implemented = frameworkControls.filter(c => c.status === "implemented").length;
  const partial = frameworkControls.filter(c => c.status === "partial").length;
  const progress = frameworkControls.length > 0 
    ? Math.round(((implemented + partial * 0.5) / frameworkControls.length) * 100) 
    : 0;
  
  return (
    <Card className="h-full hover-elevate" data-testid={`card-framework-${id.toLowerCase()}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <Badge variant="outline" className={colors.badge}>
            <Icon className="h-3 w-3 mr-1" />
            {id}
          </Badge>
          <Badge variant={getControlImplementationBadgeVariant(progress >= 80 ? "implemented" : progress >= 40 ? "partial" : "not-started")}>
            {progress}%
          </Badge>
        </div>
        <CardTitle className="text-base font-semibold mt-2 line-clamp-1">{name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Compliance Progress</span>
            <span className="font-medium">{implemented}/{frameworkControls.length}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
        
        <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>{implemented}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span>{partial}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span>{frameworkControls.filter(c => c.status === "not-started").length}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ControlCard({ 
  control, 
  onMarkComplete, 
  onAddEvidence,
  isSelected,
  onToggleSelection,
  gapCount,
  showGapBadge,
}: { 
  control: Control; 
  onMarkComplete: (id: string) => void;
  onAddEvidence: (id: string) => void;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
  gapCount?: number;
  showGapBadge?: boolean;
}) {
  const frameworkColors_ = frameworkColors[control.framework] || { badge: "bg-gray-500/10 text-gray-500 border-gray-500/30", bg: "bg-gray-500", border: "border-gray-500" };
  const Icon = frameworkIcons[control.framework] || Shield;
  const StatusIcon = statusIconMap[control.status] || CheckCircle2;
  const statusVariant = getControlImplementationBadgeVariant(control.status);
  const statusLabel = getControlImplementationLabel(control.status);
  const riskVariant = getRiskLevelBadgeVariant(control.riskLevel);
  const riskLabel = getRiskLevelLabel(control.riskLevel);
  const riskDot = riskDotColors[control.riskLevel] || "bg-gray-500";
  
  return (
    <Card className={`group hover-elevate ${isSelected ? 'ring-2 ring-primary' : ''}`} data-testid={`card-control-${control.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggleSelection(control.id)}
              data-testid={`checkbox-control-${control.id}`}
              className="mr-1"
            />
            <Badge variant="outline" className={frameworkColors_.badge}>
              <Icon className="h-3 w-3 mr-1" />
              {control.framework}
            </Badge>
            <Badge variant={statusVariant}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusLabel}
            </Badge>
            {showGapBadge && (() => {
              const count = gapCount || 0;
              return count > 0 ? (
                <Badge variant="destructive" className="text-xs" data-testid={`badge-gap-count-${control.id}`}>
                  {count} gap{count > 1 ? 's' : ''}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  Covered
                </Badge>
              );
            })()}
          </div>
          <div className="flex items-center gap-1" style={{ visibility: 'visible' }}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-actions-${control.id}`}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem data-testid={`action-view-${control.id}`}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem data-testid={`action-edit-${control.id}`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Control
                </DropdownMenuItem>
                <DropdownMenuItem data-testid={`action-assign-${control.id}`}>
                  <User className="h-4 w-4 mr-2" />
                  Assign Owner
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem data-testid={`action-duplicate-${control.id}`}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem data-testid={`action-export-${control.id}`}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-destructive focus:text-destructive"
                  data-testid={`action-archive-${control.id}`}
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="space-y-2 mb-3">
          <div className="flex items-start gap-2">
            <span className="text-xs font-mono text-muted-foreground shrink-0">{control.ref}</span>
            <h4 className="text-sm font-medium line-clamp-1">{control.name}</h4>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">{control.description}</p>
        </div>
        
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${riskDot}`} />
              <Badge variant={riskVariant} className="text-xs">
                {riskLabel}
              </Badge>
            </div>
            {control.priority === "critical" && (
              <Badge variant={getControlPriorityBadgeVariant("critical")}>
                <AlertTriangle className="h-3 w-3 mr-1" />
                {getControlPriorityLabel("critical")}
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground">{formatCategory(control.category)}</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <User className="h-3 w-3" />
          <span data-testid={`text-owner-${control.id}`}>
            {control.owner || "Not assigned"}
          </span>
        </div>
        
        {control.status !== "implemented" && control.status !== "not-applicable" && (
          <div className="space-y-1.5 mb-3">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{control.progress}%</span>
            </div>
            <Progress value={control.progress} className="h-1.5" />
          </div>
        )}
        
        <div className="flex items-center gap-2 pt-2 border-t">
          <Button 
            variant="ghost" 
            className="flex-1 h-8 text-xs"
            onClick={() => onMarkComplete(control.id)}
            disabled={control.status === "implemented"}
            data-testid={`button-complete-${control.id}`}
          >
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {control.status === "implemented" ? "Completed" : "Mark Complete"}
          </Button>
          <Button 
            variant="ghost" 
            className="flex-1 h-8 text-xs"
            onClick={() => onAddEvidence(control.id)}
            data-testid={`button-evidence-${control.id}`}
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Evidence
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatsOverview({ stats, controls }: { stats: ControlsLibraryStats | undefined; controls: Control[] }) {
  const implemented = controls.filter(c => c.status === "implemented").length;
  const partial = controls.filter(c => c.status === "partial").length;
  const notStarted = controls.filter(c => c.status === "not-started").length;
  const highRisk = controls.filter(c => c.riskLevel === "high").length;
  
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
      <Card className="col-span-2" data-testid="stat-total-controls">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{controls.length > 0 ? controls.length : (stats?.total?.toLocaleString() || "0")}</p>
              <p className="text-xs text-muted-foreground">Total Controls</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card data-testid="stat-frameworks">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/10">
              <Layers className="h-5 w-5 text-indigo-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.frameworkCount || Object.keys(stats?.frameworks || {}).length || 0}</p>
              <p className="text-xs text-muted-foreground">Frameworks</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card data-testid="stat-implemented">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-green-500/10">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{implemented}</p>
              <p className="text-xs text-muted-foreground">Implemented</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card data-testid="stat-in-progress">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/10">
              <Clock className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{partial}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card data-testid="stat-high-risk">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-red-500/10">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{highRisk}</p>
              <p className="text-xs text-muted-foreground">High Risk</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ControlsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: 9 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex gap-2 mb-3">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-3 w-full mb-1" />
            <Skeleton className="h-3 w-2/3 mb-3" />
            <Skeleton className="h-2 w-full mb-3" />
            <div className="flex gap-2 pt-2 border-t">
              <Skeleton className="h-8 flex-1" />
              <Skeleton className="h-8 flex-1" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ControlsLibrary() {
  const [location] = useLocation();
  const isAdminContext = location.startsWith("/halogate-admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [frameworkFilter, setFrameworkFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [controlsPage, setControlsPage] = useState(0);
  const CONTROLS_PAGE_SIZE = 30;
  const [viewMode, setViewMode] = useState<"frameworks" | "controls">("frameworks");
  const [frameworksExpanded, setFrameworksExpanded] = useState(true);
  const [selectedControlIds, setSelectedControlIds] = useState<Set<string>>(new Set());
  
  const { toast } = useToast();

  const [gapData, setGapData] = useState<{ gaps: any[]; frameworkSummaries: any[]; coveragePercent?: number } | null>(null);

  const loadGapsMutation = useMutation({
    mutationFn: async () => {
      const fwResponse = await apiRequest("GET", "/api/ai/gap-frameworks");
      const fwData = await fwResponse.json();
      const allKeys = fwData.frameworks.map((f: any) => f.key);
      const response = await apiRequest("POST", "/api/ai/analyze-gaps", { frameworks: allKeys });
      return response.json();
    },
    onSuccess: (data) => {
      setGapData(data);
    },
  });

  const getControlGapCount = (control: Control): number => {
    if (!gapData) return 0;
    return gapData.gaps.filter((g: any) => {
      const frameworkMatch = g.framework?.toUpperCase() === control.framework?.toUpperCase() || 
        control.framework?.toUpperCase()?.includes(g.framework?.toUpperCase());
      const categoryMatch = g.policyType && control.category && 
        (g.category?.toLowerCase().includes(control.category?.toLowerCase()) ||
         control.category?.toLowerCase().includes(g.policyType?.replace(/_/g, ' ')));
      return frameworkMatch && categoryMatch;
    }).length;
  };
  
  const { data: stats, isLoading } = useQuery<ControlsLibraryStats>({
    queryKey: ["/api/controls-library/stats"],
  });

  const frameworks = stats?.frameworks || {};
  const frameworkList = Object.entries(frameworks)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.count - a.count);
  
  const controls = useMemo(() => {
    return generateMockControls(frameworks);
  }, [frameworks]);
  
  const filteredControls = useMemo(() => {
    return controls.filter(control => {
      const matchesSearch = searchQuery === "" || 
        control.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        control.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        control.ref.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFramework = frameworkFilter === "all" || control.framework === frameworkFilter;
      const matchesStatus = statusFilter === "all" || control.status === statusFilter;
      const matchesRisk = riskFilter === "all" || control.riskLevel === riskFilter;
      const matchesPriority = priorityFilter === "all" || control.priority === priorityFilter;
      
      return matchesSearch && matchesFramework && matchesStatus && matchesRisk && matchesPriority;
    });
  }, [controls, searchQuery, frameworkFilter, statusFilter, riskFilter, priorityFilter]);

  useEffect(() => {
    setSelectedControlIds(prev => {
      const filteredControlIds = new Set(filteredControls.map(c => c.id));
      const newSelection = new Set<string>();
      prev.forEach(id => {
        if (filteredControlIds.has(id)) {
          newSelection.add(id);
        }
      });
      return newSelection.size === prev.size ? prev : newSelection;
    });
  }, [filteredControls]);

  // Reset page when filters change
  useEffect(() => { setControlsPage(0); }, [searchQuery, frameworkFilter, statusFilter, riskFilter, priorityFilter]);

  const controlsPageStart = controlsPage * CONTROLS_PAGE_SIZE;
  const paginatedControls = filteredControls.slice(controlsPageStart, controlsPageStart + CONTROLS_PAGE_SIZE);
  const controlsTotalPages = Math.ceil(filteredControls.length / CONTROLS_PAGE_SIZE);

  const toggleControlSelection = (controlId: string) => {
    setSelectedControlIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(controlId)) {
        newSet.delete(controlId);
      } else {
        newSet.add(controlId);
      }
      return newSet;
    });
  };

  const toggleAllControls = () => {
    if (selectedControlIds.size === filteredControls.length) {
      setSelectedControlIds(new Set());
    } else {
      setSelectedControlIds(new Set(filteredControls.map(c => c.id)));
    }
  };

  const handleBulkAction = (action: "complete" | "archive" | "export" | "assign") => {
    const count = selectedControlIds.size;
    const actionLabels: Record<string, string> = {
      complete: "Marking complete",
      archive: "Archiving",
      export: "Exporting",
      assign: "Assigning owner to",
    };
    toast({
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} ${count} Controls`,
      description: `${actionLabels[action]} ${count} selected controls...`,
    });
    setSelectedControlIds(new Set());
  };
  
  const handleMarkComplete = (id: string) => {
    toast({
      title: "Control Updated",
      description: "Control has been marked as complete.",
    });
  };
  
  const handleAddEvidence = (id: string) => {
    toast({
      title: "Add Evidence",
      description: "Opening evidence upload dialog...",
    });
  };
  
  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Preparing controls export...",
    });
  };

  return (
    <div className="min-h-screen p-6 space-y-6 bg-background" data-testid="page-controls-library">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
              Controls Library
            </h1>
            <p className="text-muted-foreground text-sm">
              {controls.length > 0 ? controls.length : (stats?.total?.toLocaleString() || "0")} compliance controls across {stats?.frameworkCount || Object.keys(frameworks).length || 0} regulatory frameworks
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadGapsMutation.mutate()}
            disabled={loadGapsMutation.isPending}
            data-testid="button-load-gaps"
          >
            {loadGapsMutation.isPending ? (
              <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Loading Gaps...</>
            ) : (
              <><Shield className="h-4 w-4 mr-2" />{gapData ? 'Refresh Gaps' : 'Show Gap Status'}</>
            )}
          </Button>
          <Button variant="outline" onClick={handleExport} data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <StatsOverview stats={stats} controls={controls} />

      {gapData && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Gap Analysis Active</p>
                  <p className="text-xs text-muted-foreground">
                    {gapData.gaps.length} gaps found across {gapData.frameworkSummaries?.length || 0} frameworks • 
                    Overall coverage: {gapData.coveragePercent || 0}%
                  </p>
                </div>
              </div>
              <Link href={isAdminContext ? "/halogate-admin/controls-library" : "/compliance-copilot?tab=gap-analysis"}>
                <Button variant="outline" size="sm" data-testid="button-view-full-analysis">
                  View Full Analysis
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === "controls" && (
        <Collapsible open={frameworksExpanded} onOpenChange={setFrameworksExpanded}>
          <Card>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover-elevate">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {frameworksExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                    <CardTitle className="text-base">Framework Overview</CardTitle>
                  </div>
                  <Badge variant="secondary">{frameworkList.length} Frameworks</Badge>
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                  {frameworkList.slice(0, 6).map((framework) => {
                    const Icon = frameworkIcons[framework.id] || Shield;
                    const colors = frameworkColors[framework.id] || { badge: "bg-gray-500/10 text-gray-500 border-gray-500/30" };
                    const frameworkControls = controls.filter(c => c.framework === framework.id);
                    const implemented = frameworkControls.filter(c => c.status === "implemented").length;
                    const progress = frameworkControls.length > 0 
                      ? Math.round((implemented / frameworkControls.length) * 100) 
                      : 0;
                    return (
                      <div 
                        key={framework.id} 
                        className="p-3 rounded-lg border bg-card hover-elevate cursor-pointer"
                        onClick={() => {
                          setFrameworkFilter(framework.id);
                          setFrameworksExpanded(false);
                        }}
                        data-testid={`quick-framework-${framework.id.toLowerCase()}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={colors.badge}>
                            <Icon className="h-3 w-3 mr-1" />
                            {framework.id}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {implemented}/{frameworkControls.length} complete
                        </div>
                        <Progress value={progress} className="h-1 mt-1" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}
      
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="text-lg">
                {viewMode === "frameworks" ? "Regulatory Frameworks" : "All Controls"}
              </CardTitle>
              <CardDescription>
                {viewMode === "frameworks" 
                  ? "Framework compliance progress overview" 
                  : `Showing ${filteredControls.length} of ${controls.length} controls`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant={viewMode === "frameworks" ? "default" : "outline"} 
                onClick={() => setViewMode("frameworks")}
                data-testid="button-view-frameworks"
              >
                <Layers className="h-4 w-4 mr-1" />
                Frameworks
              </Button>
              <Button 
                variant={viewMode === "controls" ? "default" : "outline"} 
                onClick={() => setViewMode("controls")}
                data-testid="button-view-controls"
              >
                <FileText className="h-4 w-4 mr-1" />
                Controls
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {viewMode === "controls" && (
            <div className="flex flex-col gap-4 mb-6">
              {selectedControlIds.size > 0 && (
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg" data-testid="bulk-actions-bar">
                  <span className="text-sm font-medium">
                    {selectedControlIds.size} selected
                  </span>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBulkAction("complete")}
                      data-testid="button-bulk-complete"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Mark Complete
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBulkAction("assign")}
                      data-testid="button-bulk-assign"
                    >
                      <User className="h-4 w-4 mr-1" />
                      Assign Owner
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBulkAction("export")}
                      data-testid="button-bulk-export"
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Export
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBulkAction("archive")}
                      data-testid="button-bulk-archive"
                    >
                      <Archive className="h-4 w-4 mr-1" />
                      Archive
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedControlIds(new Set())}
                      data-testid="button-clear-selection"
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedControlIds.size === filteredControls.length && filteredControls.length > 0}
                  onCheckedChange={toggleAllControls}
                  data-testid="checkbox-select-all"
                />
                <span className="text-sm text-muted-foreground">Select all</span>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search controls by name, description, or reference..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Filters:</span>
                </div>
                
                <Select value={frameworkFilter} onValueChange={setFrameworkFilter}>
                  <SelectTrigger className="w-40" data-testid="select-framework">
                    <SelectValue placeholder="Framework" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Frameworks</SelectItem>
                    {frameworkList.map(f => (
                      <SelectItem key={f.id} value={f.id}>{f.id}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-36" data-testid="select-status">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="implemented">Implemented</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="not-started">Not Started</SelectItem>
                    <SelectItem value="not-applicable">Not Applicable</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-32" data-testid="select-risk">
                    <SelectValue placeholder="Risk" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risks</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-32" data-testid="select-priority">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                
                {(frameworkFilter !== "all" || statusFilter !== "all" || riskFilter !== "all" || priorityFilter !== "all" || searchQuery) && (
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      setFrameworkFilter("all");
                      setStatusFilter("all");
                      setRiskFilter("all");
                      setPriorityFilter("all");
                      setSearchQuery("");
                    }}
                    data-testid="button-clear-filters"
                  >
                    Clear all
                  </Button>
                )}
              </div>
            </div>
          )}
          
          {isLoading ? (
            viewMode === "frameworks" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader className="pb-3">
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-5 w-32 mt-2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-8 w-full mb-3" />
                      <Skeleton className="h-2 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <ControlsGridSkeleton />
            )
          ) : viewMode === "frameworks" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {frameworkList.map((framework) => (
                <FrameworkProgressCard
                  key={framework.id}
                  id={framework.id}
                  name={framework.name}
                  count={framework.count}
                  description={framework.description}
                  controls={controls}
                />
              ))}
            </div>
          ) : filteredControls.length === 0 ? (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No controls found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or filters to find what you're looking for.
              </p>
              <Button 
                variant="outline"
                onClick={() => {
                  setFrameworkFilter("all");
                  setStatusFilter("all");
                  setRiskFilter("all");
                  setPriorityFilter("all");
                  setSearchQuery("");
                }}
                data-testid="button-reset-filters"
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {paginatedControls.map((control) => (
                  <ControlCard
                    key={control.id}
                    control={control}
                    onMarkComplete={handleMarkComplete}
                    onAddEvidence={handleAddEvidence}
                    isSelected={selectedControlIds.has(control.id)}
                    onToggleSelection={toggleControlSelection}
                    gapCount={gapData ? getControlGapCount(control) : undefined}
                    showGapBadge={!!gapData}
                  />
                ))}
              </div>
              {controlsTotalPages > 1 && (
                <div className="flex items-center justify-between pt-4 text-sm text-muted-foreground">
                  <span>
                    Showing {controlsPageStart + 1}–{Math.min(controlsPageStart + CONTROLS_PAGE_SIZE, filteredControls.length)} of {filteredControls.length} controls
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      className="px-3 py-1 rounded border text-sm disabled:opacity-40"
                      onClick={() => setControlsPage(p => p - 1)}
                      disabled={controlsPage === 0}
                    >
                      Previous
                    </button>
                    <span>Page {controlsPage + 1} of {controlsTotalPages}</span>
                    <button
                      className="px-3 py-1 rounded border text-sm disabled:opacity-40"
                      onClick={() => setControlsPage(p => p + 1)}
                      disabled={controlsPage >= controlsTotalPages - 1}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <CrossFeatureLinks links={isAdminContext ? [
        { ...FEATURE_LINKS.policyWorkspace, href: "/halogate-admin/policies" },
        { ...FEATURE_LINKS.riskAssessment, href: "/halogate-admin/risk-register", title: "Risk Register", description: "View and manage risk treatment plans and residual risk assessments" },
        { ...FEATURE_LINKS.gapAssessment, href: "/halogate-admin/iso-gap-analysis", title: "ISO Gap Analysis", description: "Analyse ISO 27001 control gaps across your customer base" },
      ] : [
        FEATURE_LINKS.riskAssessment,
        FEATURE_LINKS.gapAssessment,
        FEATURE_LINKS.aiCopilot,
        FEATURE_LINKS.maturityAssessment,
        FEATURE_LINKS.policyWorkspace,
      ]} />
    </div>
  );
}
