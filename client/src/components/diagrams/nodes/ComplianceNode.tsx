import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Shield, FileText, Scale, Building2, CheckCircle2, Layers } from "lucide-react";

type ComplianceNodeData = {
  label: string;
  nodeType: "framework" | "control" | "policy" | "regulation" | "standard" | "evidence";
  description?: string;
  status?: "implemented" | "partial" | "planned" | "not_started";
  frameworkId?: string;
  controlCount?: number;
};

type ComplianceNodeType = Node<ComplianceNodeData, "compliance">;

const iconMap = {
  framework: Layers,
  control: Shield,
  policy: FileText,
  regulation: Scale,
  standard: BookOpen,
  evidence: CheckCircle2,
};

const colorMap = {
  framework: "border-indigo-500/50 bg-indigo-500/10",
  control: "border-teal-500/50 bg-teal-500/10",
  policy: "border-blue-500/50 bg-blue-500/10",
  regulation: "border-purple-500/50 bg-purple-500/10",
  standard: "border-cyan-500/50 bg-cyan-500/10",
  evidence: "border-green-500/50 bg-green-500/10",
};

const headerColorMap = {
  framework: "bg-indigo-500/20 text-indigo-300",
  control: "bg-teal-500/20 text-teal-300",
  policy: "bg-blue-500/20 text-blue-300",
  regulation: "bg-purple-500/20 text-purple-300",
  standard: "bg-cyan-500/20 text-cyan-300",
  evidence: "bg-green-500/20 text-green-300",
};

const statusColors = {
  implemented: "bg-green-500/20 text-green-400 border-green-500/30",
  partial: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  planned: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  not_started: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export const ComplianceNode = memo(({ data, selected }: NodeProps<ComplianceNodeType>) => {
  const Icon = iconMap[data.nodeType] || Shield;
  const color = colorMap[data.nodeType] || colorMap.control;
  const headerColor = headerColorMap[data.nodeType] || headerColorMap.control;

  return (
    <div
      className={`rounded-lg border-2 shadow-md min-w-[180px] max-w-[240px] bg-card text-card-foreground transition-shadow ${color} ${
        selected ? "ring-2 ring-primary shadow-lg" : ""
      }`}
      data-testid={`node-compliance-${data.nodeType}`}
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
          {data.status && (
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${statusColors[data.status] || ""}`}
            >
              {data.status}
            </Badge>
          )}
          {data.controlCount !== undefined && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {data.controlCount} controls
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

ComplianceNode.displayName = "ComplianceNode";
