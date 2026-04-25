import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ClipboardList,
  CheckCircle2,
  Bell,
  Plug,
  GitBranch,
  Clock,
  Plus,
  Trash2,
  Save,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  GripVertical,
  X,
  FileText,
  Search,
  ShieldCheck,
  Zap,
  Users,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

export type StepType =
  | "task"
  | "approval"
  | "notification"
  | "integration"
  | "decision"
  | "delay"
  | "form"
  | "review"
  | "automation"
  | "document"
  | "verification";

export type AssigneeRole =
  | "privacy_officer"
  | "legal_counsel"
  | "compliance_manager"
  | "compliance_team"
  | "security_team"
  | "it_admin"
  | "hr_manager"
  | "data_steward"
  | "business_owner"
  | "vendor_manager"
  | "training_coordinator"
  | "audit_team"
  | "dpo"
  | "ciso"
  | "requester"
  | "system";

export interface WorkflowStep {
  id: string;
  name: string;
  type: StepType;
  description: string;
  assigneeRole: AssigneeRole;
  slaHours: number;
  order?: number;
  x?: number;
  y?: number;
  config: {
    required?: boolean;
    formFields?: string[];
    approvers?: AssigneeRole[];
    notificationTemplate?: string;
    integrationTarget?: string;
    automationScript?: string;
    conditions?: Record<string, unknown>;
    outputs?: string[];
    dependencies?: string[];
  };
  position?: { x: number; y: number };
}

export interface WorkflowConnection {
  from: string;
  to: string;
}

interface WorkflowDesignerProps {
  initialSteps?: WorkflowStep[];
  onChange?: (steps: WorkflowStep[], connections: WorkflowConnection[]) => void;
  readOnly?: boolean;
}

const stepTypeConfig: Record<
  StepType,
  { icon: typeof ClipboardList; color: string; label: string }
> = {
  task: { icon: ClipboardList, color: "from-blue-500 to-blue-600", label: "Task" },
  approval: { icon: CheckCircle2, color: "from-green-500 to-green-600", label: "Approval" },
  notification: { icon: Bell, color: "from-yellow-500 to-yellow-600", label: "Notification" },
  integration: { icon: Plug, color: "from-purple-500 to-purple-600", label: "Integration" },
  decision: { icon: GitBranch, color: "from-orange-500 to-orange-600", label: "Decision" },
  delay: { icon: Clock, color: "from-gray-500 to-gray-600", label: "Delay" },
  form: { icon: FileText, color: "from-cyan-500 to-cyan-600", label: "Form" },
  review: { icon: Search, color: "from-indigo-500 to-indigo-600", label: "Review" },
  automation: { icon: Zap, color: "from-pink-500 to-pink-600", label: "Automation" },
  document: { icon: FileText, color: "from-teal-500 to-teal-600", label: "Document" },
  verification: {
    icon: ShieldCheck,
    color: "from-emerald-500 to-emerald-600",
    label: "Verification",
  },
};

const roleOptions: { value: AssigneeRole; label: string }[] = [
  { value: "privacy_officer", label: "Privacy Officer" },
  { value: "legal_counsel", label: "Legal Counsel" },
  { value: "compliance_manager", label: "Compliance Manager" },
  { value: "compliance_team", label: "Compliance Team" },
  { value: "security_team", label: "Security Team" },
  { value: "it_admin", label: "IT Admin" },
  { value: "hr_manager", label: "HR Manager" },
  { value: "data_steward", label: "Data Steward" },
  { value: "business_owner", label: "Business Owner" },
  { value: "vendor_manager", label: "Vendor Manager" },
  { value: "training_coordinator", label: "Training Coordinator" },
  { value: "audit_team", label: "Audit Team" },
  { value: "dpo", label: "DPO" },
  { value: "ciso", label: "CISO" },
  { value: "requester", label: "Requester" },
  { value: "system", label: "System" },
];

const paletteStepTypes: StepType[] = [
  "task",
  "approval",
  "notification",
  "integration",
  "decision",
  "delay",
];

function generateId(): string {
  return `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function StepNode({
  step,
  isSelected,
  onSelect,
  onDragStart,
  onDragEnd,
  readOnly,
  zoom,
}: {
  step: WorkflowStep;
  isSelected: boolean;
  onSelect: () => void;
  onDragStart: () => void;
  onDragEnd: (position: { x: number; y: number }) => void;
  readOnly: boolean;
  zoom: number;
}) {
  const config = stepTypeConfig[step.type] || stepTypeConfig.task;
  const Icon = config.icon;
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={nodeRef}
      className={`absolute cursor-pointer ${isSelected ? "z-20" : "z-10"}`}
      style={{
        left: (step.position?.x || 0) * zoom,
        top: (step.position?.y || 0) * zoom,
        transform: `scale(${zoom})`,
        transformOrigin: "top left",
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      drag={!readOnly}
      dragMomentum={false}
      onDragStart={onDragStart}
      onDragEnd={(_, info) => {
        const currentX = step.position?.x || 0;
        const currentY = step.position?.y || 0;
        onDragEnd({
          x: currentX + info.offset.x / zoom,
          y: currentY + info.offset.y / zoom,
        });
      }}
      onClick={onSelect}
      data-testid={`step-node-${step.id}`}
    >
      <Card
        className={`w-48 transition-all ${
          isSelected ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
        }`}
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-center gap-2">
            {!readOnly && <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />}
            <div className={`p-1.5 rounded-md bg-gradient-to-br ${config.color} text-white`}>
              <Icon className="h-3 w-3" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xs font-medium truncate">{step.name}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
            {step.description || "No description"}
          </p>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs">
              <Users className="h-2.5 w-2.5 mr-1" />
              {roleOptions.find((r) => r.value === step.assigneeRole)?.label || step.assigneeRole}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              <Clock className="h-2.5 w-2.5 mr-1" />
              {step.slaHours}h
            </Badge>
          </div>
          {step.config.required && (
            <Badge className="mt-2 text-xs bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20">
              Required
            </Badge>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ConnectionLine({
  from,
  to,
  zoom,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  zoom: number;
}) {
  const startX = from.x * zoom + 96 * zoom;
  const startY = from.y * zoom + 60 * zoom;
  const endX = to.x * zoom + 96 * zoom;
  const endY = to.y * zoom;

  const midY = (startY + endY) / 2;

  const path = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;

  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="text-muted-foreground/50"
        markerEnd="url(#arrowhead)"
      />
    </g>
  );
}

function StepPalette({
  onAddStep,
  disabled,
}: {
  onAddStep: (type: StepType) => void;
  disabled: boolean;
}) {
  return (
    <div className="w-56 border-r bg-muted/30 p-4 flex flex-col">
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Plus className="h-4 w-4" />
        Step Types
      </h3>
      <ScrollArea className="flex-1">
        <div className="space-y-2">
          {paletteStepTypes.map((type) => {
            const config = stepTypeConfig[type];
            const Icon = config.icon;
            return (
              <motion.div
                key={type}
                whileHover={{ scale: disabled ? 1 : 1.02 }}
                whileTap={{ scale: disabled ? 1 : 0.98 }}
              >
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => onAddStep(type)}
                  disabled={disabled}
                  data-testid={`palette-step-${type}`}
                >
                  <div className={`p-1 rounded bg-gradient-to-br ${config.color} text-white`}>
                    <Icon className="h-3 w-3" />
                  </div>
                  {config.label}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

function StepConfigPanel({
  step,
  onUpdate,
  onClose,
  onDelete,
  readOnly,
}: {
  step: WorkflowStep;
  onUpdate: (updates: Partial<WorkflowStep>) => void;
  onClose: () => void;
  onDelete: () => void;
  readOnly: boolean;
}) {
  const [formFields, setFormFields] = useState<string>(step.config.formFields?.join(", ") || "");
  const [notificationTemplate, setNotificationTemplate] = useState<string>(
    step.config.notificationTemplate || "",
  );

  const handleFormFieldsChange = (value: string) => {
    setFormFields(value);
    const fields = value
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);
    onUpdate({
      config: { ...step.config, formFields: fields },
    });
  };

  return (
    <div className="w-80 border-l bg-muted/30 flex flex-col">
      <div className="p-4 border-b flex items-center justify-between gap-2">
        <h3 className="font-semibold text-sm">Step Configuration</h3>
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          data-testid="button-close-config"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="step-name">Step Name</Label>
            <Input
              id="step-name"
              value={step.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              disabled={readOnly}
              data-testid="input-step-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="step-type">Step Type</Label>
            <Select
              value={step.type}
              onValueChange={(value: StepType) => onUpdate({ type: value })}
              disabled={readOnly}
            >
              <SelectTrigger id="step-type" data-testid="select-step-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(stepTypeConfig).map(([type, config]) => (
                  <SelectItem key={type} value={type}>
                    <div className="flex items-center gap-2">
                      <config.icon className="h-3 w-3" />
                      {config.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="step-description">Description</Label>
            <Textarea
              id="step-description"
              value={step.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              disabled={readOnly}
              rows={3}
              data-testid="textarea-step-description"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="step-assignee">Assignee Role</Label>
            <Select
              value={step.assigneeRole}
              onValueChange={(value: AssigneeRole) => onUpdate({ assigneeRole: value })}
              disabled={readOnly}
            >
              <SelectTrigger id="step-assignee" data-testid="select-step-assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roleOptions.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="step-sla">SLA Hours</Label>
            <Input
              id="step-sla"
              type="number"
              min={1}
              value={step.slaHours}
              onChange={(e) => onUpdate({ slaHours: parseInt(e.target.value) || 1 })}
              disabled={readOnly}
              data-testid="input-step-sla"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="step-required">Required Step</Label>
            <Switch
              id="step-required"
              checked={step.config.required || false}
              onCheckedChange={(checked) =>
                onUpdate({ config: { ...step.config, required: checked } })
              }
              disabled={readOnly}
              data-testid="switch-step-required"
            />
          </div>

          {(step.type === "form" || step.type === "task") && (
            <div className="space-y-2">
              <Label htmlFor="step-form-fields">Form Fields (comma-separated)</Label>
              <Textarea
                id="step-form-fields"
                value={formFields}
                onChange={(e) => handleFormFieldsChange(e.target.value)}
                disabled={readOnly}
                placeholder="field1, field2, field3"
                rows={2}
                data-testid="textarea-form-fields"
              />
            </div>
          )}

          {step.type === "approval" && (
            <div className="space-y-2">
              <Label>Approvers</Label>
              <div className="text-xs text-muted-foreground">
                Configured approvers: {step.config.approvers?.join(", ") || "None"}
              </div>
            </div>
          )}

          {step.type === "notification" && (
            <div className="space-y-2">
              <Label htmlFor="step-notification-template">Notification Template</Label>
              <Input
                id="step-notification-template"
                value={notificationTemplate}
                onChange={(e) => {
                  setNotificationTemplate(e.target.value);
                  onUpdate({
                    config: { ...step.config, notificationTemplate: e.target.value },
                  });
                }}
                disabled={readOnly}
                placeholder="template_name"
                data-testid="input-notification-template"
              />
            </div>
          )}

          {step.type === "integration" && (
            <div className="space-y-2">
              <Label htmlFor="step-integration-target">Integration Target</Label>
              <Input
                id="step-integration-target"
                value={step.config.integrationTarget || ""}
                onChange={(e) =>
                  onUpdate({
                    config: { ...step.config, integrationTarget: e.target.value },
                  })
                }
                disabled={readOnly}
                placeholder="e.g., slack, email, webhook"
                data-testid="input-integration-target"
              />
            </div>
          )}

          {!readOnly && (
            <Button
              variant="destructive"
              className="w-full mt-4"
              onClick={onDelete}
              data-testid="button-delete-step"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Step
            </Button>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export function WorkflowDesigner({
  initialSteps = [],
  onChange,
  readOnly = false,
}: WorkflowDesignerProps) {
  const [steps, setSteps] = useState<WorkflowStep[]>(() => {
    return initialSteps.map((step, index) => ({
      ...step,
      position: step.position || {
        x: 100 + (index % 3) * 220,
        y: 50 + Math.floor(index / 3) * 150,
      },
    }));
  });
  const [connections, setConnections] = useState<WorkflowConnection[]>(() => {
    const conns: WorkflowConnection[] = [];
    initialSteps.forEach((step) => {
      step.config.dependencies?.forEach((depId) => {
        conns.push({ from: depId, to: step.id });
      });
    });
    return conns;
  });
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedStep = steps.find((s) => s.id === selectedStepId);

  const handleAddStep = useCallback(
    (type: StepType) => {
      const newStep: WorkflowStep = {
        id: generateId(),
        name: `New ${stepTypeConfig[type].label}`,
        type,
        description: "",
        assigneeRole: "compliance_manager",
        slaHours: 24,
        config: {
          required: false,
        },
        position: {
          x: 100 + (steps.length % 3) * 220,
          y: 50 + Math.floor(steps.length / 3) * 150,
        },
      };
      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setSelectedStepId(newStep.id);
      onChange?.(newSteps, connections);
    },
    [steps, connections, onChange],
  );

  const handleUpdateStep = useCallback(
    (updates: Partial<WorkflowStep>) => {
      if (!selectedStepId) return;
      const newSteps = steps.map((step) =>
        step.id === selectedStepId ? { ...step, ...updates } : step,
      );
      setSteps(newSteps);
      onChange?.(newSteps, connections);
    },
    [selectedStepId, steps, connections, onChange],
  );

  const handleDeleteStep = useCallback(() => {
    if (!selectedStepId) return;
    const newSteps = steps.filter((s) => s.id !== selectedStepId);
    const newConnections = connections.filter(
      (c) => c.from !== selectedStepId && c.to !== selectedStepId,
    );
    setSteps(newSteps);
    setConnections(newConnections);
    setSelectedStepId(null);
    onChange?.(newSteps, newConnections);
  }, [selectedStepId, steps, connections, onChange]);

  const handleStepDragEnd = useCallback(
    (stepId: string, position: { x: number; y: number }) => {
      const newSteps = steps.map((step) =>
        step.id === stepId
          ? { ...step, position: { x: Math.max(0, position.x), y: Math.max(0, position.y) } }
          : step,
      );
      setSteps(newSteps);
      setIsDragging(false);
      onChange?.(newSteps, connections);
    },
    [steps, connections, onChange],
  );

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.1, 2));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.1, 0.5));

  const handleSave = () => {
    setShowSaveDialog(true);
  };

  const confirmSave = () => {
    onChange?.(steps, connections);
    setShowSaveDialog(false);
  };

  useEffect(() => {
    if (initialSteps.length > 0 && steps.length === 0) {
      const stepsWithPositions = initialSteps.map((step, index) => ({
        ...step,
        position: step.position || {
          x: 100 + (index % 3) * 220,
          y: 50 + Math.floor(index / 3) * 150,
        },
      }));
      setSteps(stepsWithPositions);
    }
  }, [initialSteps]);

  return (
    <div className="flex h-full" data-testid="workflow-designer">
      {!readOnly && !previewMode && (
        <StepPalette onAddStep={handleAddStep} disabled={previewMode} />
      )}

      <div className="flex-1 flex flex-col">
        <div className="border-b p-2 flex items-center justify-between gap-4 bg-background">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={previewMode ? "default" : "outline"}
              onClick={() => setPreviewMode(!previewMode)}
              data-testid="button-toggle-preview"
            >
              {previewMode ? (
                <>
                  <EyeOff className="h-4 w-4 mr-2" />
                  Exit Preview
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </>
              )}
            </Button>
            {!readOnly && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddStep("task")}
                  disabled={previewMode}
                  data-testid="button-add-step"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Step
                </Button>
                {selectedStepId && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDeleteStep}
                    disabled={previewMode}
                    data-testid="button-delete-selected"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="outline"
              onClick={handleZoomOut}
              data-testid="button-zoom-out"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              size="icon"
              variant="outline"
              onClick={handleZoomIn}
              data-testid="button-zoom-in"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            {!readOnly && (
              <Button
                size="sm"
                onClick={handleSave}
                disabled={previewMode}
                data-testid="button-save-workflow"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            )}
          </div>
        </div>

        <div
          ref={canvasRef}
          className="flex-1 relative overflow-auto bg-muted/20"
          style={{
            backgroundImage: `radial-gradient(circle, hsl(var(--muted-foreground) / 0.15) 1px, transparent 1px)`,
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          }}
          onClick={(e) => {
            if (e.target === canvasRef.current) {
              setSelectedStepId(null);
            }
          }}
          data-testid="workflow-canvas"
        >
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ minWidth: "100%", minHeight: "100%" }}
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="currentColor"
                  className="text-muted-foreground/50"
                />
              </marker>
            </defs>
            {connections.map((conn, index) => {
              const fromStep = steps.find((s) => s.id === conn.from);
              const toStep = steps.find((s) => s.id === conn.to);
              if (!fromStep?.position || !toStep?.position) return null;
              return (
                <ConnectionLine
                  key={`${conn.from}-${conn.to}-${index}`}
                  from={fromStep.position}
                  to={toStep.position}
                  zoom={zoom}
                />
              );
            })}
          </svg>

          <AnimatePresence>
            {steps.map((step) => (
              <StepNode
                key={step.id}
                step={step}
                isSelected={step.id === selectedStepId}
                onSelect={() => !isDragging && setSelectedStepId(step.id)}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={(position) => handleStepDragEnd(step.id, position)}
                readOnly={readOnly || previewMode}
                zoom={zoom}
              />
            ))}
          </AnimatePresence>

          {steps.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground">No steps in this workflow</p>
                {!readOnly && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Drag a step type from the palette or click "Add Step" to begin
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedStep && !previewMode && (
        <StepConfigPanel
          step={selectedStep}
          onUpdate={handleUpdateStep}
          onClose={() => setSelectedStepId(null)}
          onDelete={handleDeleteStep}
          readOnly={readOnly}
        />
      )}

      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent data-testid="dialog-save-workflow">
          <DialogHeader>
            <DialogTitle>Save Workflow</DialogTitle>
            <DialogDescription>
              Your workflow has {steps.length} steps and {connections.length} connections.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex flex-wrap gap-2">
              {steps.map((step) => (
                <Badge key={step.id} variant="secondary">
                  {step.name}
                </Badge>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
              data-testid="button-cancel-save"
            >
              Cancel
            </Button>
            <Button onClick={confirmSave} data-testid="button-confirm-save">
              <Save className="h-4 w-4 mr-2" />
              Confirm Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default WorkflowDesigner;
