import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import { User, Server, Network, Building2, Workflow, Box, CircleDot } from "lucide-react";

type GenericNodeData = {
  label: string;
  nodeType?: "person" | "server" | "network" | "department" | "process" | "system" | "default";
  description?: string;
  status?: string;
  icon?: string;
};

type GenericNodeType = Node<GenericNodeData, "generic">;

const iconMap: Record<string, any> = {
  person: User,
  server: Server,
  network: Network,
  department: Building2,
  process: Workflow,
  system: Box,
  default: CircleDot,
};

const colorMap: Record<string, string> = {
  person: "border-sky-500/50 bg-sky-500/10",
  server: "border-slate-500/50 bg-slate-500/10",
  network: "border-violet-500/50 bg-violet-500/10",
  department: "border-rose-500/50 bg-rose-500/10",
  process: "border-teal-500/50 bg-teal-500/10",
  system: "border-cyan-500/50 bg-cyan-500/10",
  default: "border-gray-500/50 bg-gray-500/10",
};

export const GenericNode = memo(({ data, selected }: NodeProps<GenericNodeType>) => {
  const nodeType = data.nodeType || "default";
  const Icon = iconMap[nodeType] || CircleDot;
  const color = colorMap[nodeType] || colorMap.default;

  return (
    <div
      className={`rounded-lg border-2 shadow-md min-w-[150px] max-w-[200px] bg-card text-card-foreground transition-shadow ${color} ${
        selected ? "ring-2 ring-primary shadow-lg" : ""
      }`}
      data-testid={`node-generic-${nodeType}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-primary !w-2.5 !h-2.5" />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!bg-primary !w-2.5 !h-2.5"
      />

      <div className="flex items-center gap-2 px-3 py-2.5">
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <span className="text-sm font-medium truncate block">{data.label}</span>
          {data.description && (
            <span className="text-[11px] text-muted-foreground truncate block">
              {data.description}
            </span>
          )}
        </div>
      </div>
      {data.status && (
        <div className="px-3 pb-2">
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            {data.status}
          </Badge>
        </div>
      )}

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

GenericNode.displayName = "GenericNode";
