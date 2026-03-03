import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import { Database, Cloud, Server, Globe, FileInput, FileOutput, Cog, Shield } from "lucide-react";

type DataFlowNodeData = {
  label: string;
  nodeType: "source" | "processing" | "storage" | "destination" | "external";
  description?: string;
  dataTypes?: string[];
  legalBasis?: string;
  isActive?: boolean;
};

type DataFlowNodeType = Node<DataFlowNodeData, "dataFlow">;

const iconMap = {
  source: FileInput,
  processing: Cog,
  storage: Database,
  destination: FileOutput,
  external: Globe,
};

const colorMap = {
  source: "border-blue-500/50 bg-blue-500/10",
  processing: "border-amber-500/50 bg-amber-500/10",
  storage: "border-green-500/50 bg-green-500/10",
  destination: "border-purple-500/50 bg-purple-500/10",
  external: "border-red-500/50 bg-red-500/10",
};

const headerColorMap = {
  source: "bg-blue-500/20 text-blue-300",
  processing: "bg-amber-500/20 text-amber-300",
  storage: "bg-green-500/20 text-green-300",
  destination: "bg-purple-500/20 text-purple-300",
  external: "bg-red-500/20 text-red-300",
};

export const DataFlowNode = memo(({ data, selected }: NodeProps<DataFlowNodeType>) => {
  const Icon = iconMap[data.nodeType] || Server;
  const color = colorMap[data.nodeType] || colorMap.source;
  const headerColor = headerColorMap[data.nodeType] || headerColorMap.source;

  return (
    <div
      className={`rounded-lg border-2 shadow-md min-w-[180px] max-w-[240px] bg-card text-card-foreground transition-shadow ${color} ${
        selected ? "ring-2 ring-primary shadow-lg" : ""
      }`}
      data-testid={`node-data-flow-${data.nodeType}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-primary !w-2.5 !h-2.5" />

      <div className={`flex items-center gap-2 px-3 py-2 rounded-t-md ${headerColor}`}>
        <Icon className="h-4 w-4 shrink-0" />
        <span className="text-sm font-medium truncate">{data.label}</span>
      </div>

      <div className="px-3 py-2 space-y-1.5">
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{data.description}</p>
        )}
        {data.dataTypes && data.dataTypes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.dataTypes.slice(0, 3).map((dt) => (
              <Badge key={dt} variant="secondary" className="text-[10px] px-1.5 py-0">
                {dt}
              </Badge>
            ))}
            {data.dataTypes.length > 3 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                +{data.dataTypes.length - 3}
              </Badge>
            )}
          </div>
        )}
        {data.legalBasis && (
          <div className="flex items-center gap-1 mt-1">
            <Shield className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">{data.legalBasis}</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="!bg-primary !w-2.5 !h-2.5" />
    </div>
  );
});

DataFlowNode.displayName = "DataFlowNode";
