import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  GitBranch,
  Bell,
  CheckCircle2,
  Clock,
  Play,
  Settings,
  AlertTriangle,
  Mail,
  FileText,
  UserCheck,
  Shield,
} from "lucide-react";

type WorkflowNodeData = {
  label: string;
  nodeType: "trigger" | "action" | "condition" | "notification" | "approval" | "end";
  description?: string;
  status?: "active" | "completed" | "pending" | "error";
  automationLevel?: "full" | "partial" | "manual";
};

type WorkflowNodeType = Node<WorkflowNodeData, "workflow">;

const iconMap = {
  trigger: Play,
  action: Zap,
  condition: GitBranch,
  notification: Bell,
  approval: UserCheck,
  end: CheckCircle2,
};

const colorMap = {
  trigger: "border-emerald-500/50 bg-emerald-500/10",
  action: "border-blue-500/50 bg-blue-500/10",
  condition: "border-amber-500/50 bg-amber-500/10",
  notification: "border-purple-500/50 bg-purple-500/10",
  approval: "border-orange-500/50 bg-orange-500/10",
  end: "border-gray-500/50 bg-gray-500/10",
};

const headerColorMap = {
  trigger: "bg-emerald-500/20 text-emerald-300",
  action: "bg-blue-500/20 text-blue-300",
  condition: "bg-amber-500/20 text-amber-300",
  notification: "bg-purple-500/20 text-purple-300",
  approval: "bg-orange-500/20 text-orange-300",
  end: "bg-gray-500/20 text-gray-300",
};

const statusBadgeMap = {
  active: "bg-green-500/20 text-green-400 border-green-500/30",
  completed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  error: "bg-red-500/20 text-red-400 border-red-500/30",
};

export const WorkflowNode = memo(({ data, selected }: NodeProps<WorkflowNodeType>) => {
  const Icon = iconMap[data.nodeType] || Settings;
  const color = colorMap[data.nodeType] || colorMap.action;
  const headerColor = headerColorMap[data.nodeType] || headerColorMap.action;
  const isCondition = data.nodeType === "condition";

  return (
    <div
      className={`rounded-lg border-2 shadow-md min-w-[170px] max-w-[220px] bg-card text-card-foreground transition-shadow ${color} ${
        selected ? "ring-2 ring-primary shadow-lg" : ""
      } ${isCondition ? "rotate-0" : ""}`}
      data-testid={`node-workflow-${data.nodeType}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-primary !w-2.5 !h-2.5" />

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
              className={`text-[10px] px-1.5 py-0 ${statusBadgeMap[data.status] || ""}`}
            >
              {data.status}
            </Badge>
          )}
          {data.automationLevel && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {data.automationLevel}
            </Badge>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-primary !w-2.5 !h-2.5" />
      {isCondition && (
        <Handle
          type="source"
          position={Position.Right}
          id="false"
          className="!bg-red-400 !w-2.5 !h-2.5"
        />
      )}
    </div>
  );
});

WorkflowNode.displayName = "WorkflowNode";
