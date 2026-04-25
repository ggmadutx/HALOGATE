import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Shield,
  Target,
  Activity,
  ShieldAlert,
  ShieldCheck,
  Bug,
  Flame,
} from "lucide-react";

type RiskNodeData = {
  label: string;
  nodeType: "threat" | "vulnerability" | "control" | "asset" | "impact";
  description?: string;
  severity?: "critical" | "high" | "medium" | "low";
  likelihood?: "very_likely" | "likely" | "possible" | "unlikely";
  mitigationStatus?: "mitigated" | "partial" | "unmitigated";
};

type RiskNodeType = Node<RiskNodeData, "risk">;

const iconMap = {
  threat: Flame,
  vulnerability: Bug,
  control: ShieldCheck,
  asset: Target,
  impact: AlertTriangle,
};

const colorMap = {
  threat: "border-red-500/50 bg-red-500/10",
  vulnerability: "border-orange-500/50 bg-orange-500/10",
  control: "border-green-500/50 bg-green-500/10",
  asset: "border-blue-500/50 bg-blue-500/10",
  impact: "border-amber-500/50 bg-amber-500/10",
};

const headerColorMap = {
  threat: "bg-red-500/20 text-red-300",
  vulnerability: "bg-orange-500/20 text-orange-300",
  control: "bg-green-500/20 text-green-300",
  asset: "bg-blue-500/20 text-blue-300",
  impact: "bg-amber-500/20 text-amber-300",
};

const severityColors = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

export const RiskNode = memo(({ data, selected }: NodeProps<RiskNodeType>) => {
  const Icon = iconMap[data.nodeType] || Shield;
  const color = colorMap[data.nodeType] || colorMap.asset;
  const headerColor = headerColorMap[data.nodeType] || headerColorMap.asset;

  return (
    <div
      className={`rounded-lg border-2 shadow-md min-w-[170px] max-w-[220px] bg-card text-card-foreground transition-shadow ${color} ${
        selected ? "ring-2 ring-primary shadow-lg" : ""
      }`}
      data-testid={`node-risk-${data.nodeType}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-primary !w-2.5 !h-2.5" />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!bg-primary !w-2.5 !h-2.5"
      />

      <div className={`flex items-center gap-2 px-3 py-2 rounded-t-md ${headerColor}`}>
        <Icon className="h-4 w-4 shrink-0" />
        <span className="text-sm font-medium truncate">{data.label}</span>
      </div>

      <div className="px-3 py-2 space-y-1.5">
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{data.description}</p>
        )}
        <div className="flex items-center gap-1 flex-wrap">
          {data.severity && (
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${severityColors[data.severity] || ""}`}
            >
              {data.severity}
            </Badge>
          )}
          {data.mitigationStatus && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {data.mitigationStatus}
            </Badge>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-primary !w-2.5 !h-2.5" />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!bg-primary !w-2.5 !h-2.5"
      />
    </div>
  );
});

RiskNode.displayName = "RiskNode";
