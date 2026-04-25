import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Zap,
  Plus,
  Trash2,
  Power,
  PowerOff,
  AlertTriangle,
  FileSearch,
  Target,
  Shield,
  Bell,
  Clock,
  CheckCircle2,
  Settings,
  ArrowRight,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

const TRIGGER_TYPES = [
  {
    value: "dsar_sla_breach",
    label: "DSAR SLA Breach",
    icon: FileSearch,
    description: "When a DSAR request exceeds its SLA deadline",
    hub: "Privacy",
  },
  {
    value: "critical_risk_detected",
    label: "Critical Risk Detected",
    icon: Target,
    description: "When a risk score exceeds the critical threshold",
    hub: "Audit",
  },
  {
    value: "incident_created",
    label: "New Incident Created",
    icon: AlertTriangle,
    description: "When a security incident is reported",
    hub: "Incidents",
  },
  {
    value: "control_overdue",
    label: "Control Review Overdue",
    icon: Shield,
    description: "When a control review passes its due date",
    hub: "Audit",
  },
  {
    value: "policy_expiring",
    label: "Policy Expiring Soon",
    icon: Clock,
    description: "When a policy is within 30 days of expiration",
    hub: "Governance",
  },
  {
    value: "maturity_drop",
    label: "Maturity Score Drop",
    icon: Target,
    description: "When maturity score decreases below threshold",
    hub: "Audit",
  },
  {
    value: "vendor_review_due",
    label: "Vendor Assessment Due",
    icon: FileSearch,
    description: "When a vendor assessment is approaching its review",
    hub: "Operations",
  },
  {
    value: "training_overdue",
    label: "Training Overdue",
    icon: Bell,
    description: "When team members have overdue compliance training",
    hub: "Training",
  },
  {
    value: "evidence_expiring",
    label: "Evidence Expiring",
    icon: Clock,
    description: "When compliance evidence is",
    hub: "Evidence",
  },
  {
    value: "onchain_alert",
    label: "On-Chain Alert",
    icon: AlertTriangle,
    description: "When blockchain monitoring detects suspicious activity",
    hub: "Blockchain",
  },
  {
    value: "consent_withdrawal",
    label: "Consent Withdrawal",
    icon: Shield,
    description: "When a data subject withdraws consent requiring action",
    hub: "Consent",
  },
  {
    value: "regulation_change",
    label: "Regulatory Change",
    icon: Bell,
    description: "When a new regulation or amendment affects your",
    hub: "Regulatory",
  },
];

const ACTION_TYPES = [
  {
    value: "create_incident",
    label: "Create Incident",
    description: "Auto-create an incident record in the Incident Hub",
  },
  {
    value: "send_notification",
    label: "Send Notification",
    description: "Send an in-app notification to specified roles",
  },
  {
    value: "create_risk",
    label: "Create Risk Entry",
    description: "Auto-create a risk register entry in the Audit Hub",
  },
  { value: "escalate", label: "Escalate to Manager", description: "Escalate to team lead or DPO" },
  {
    value: "create_task",
    label: "Create Remediation Task",
    description: "Auto-create a task for the compliance team",
  },
  {
    value: "renew_evidence",
    label: "Trigger Evidence Renewal",
    description: "Start evidence renewal workflow in the Evidence Hub",
  },
  {
    value: "anchor_evidence",
    label: "Anchor Evidence On-Chain",
    description: "Queue evidence for blockchain anchoring in the Blockchain",
  },
];

interface AutomationRule {
  id: string;
  name: string;
  description?: string;
  triggerType: string;
  conditions?: string;
  actions?: string;
  enabled: boolean;
  createdAt?: string;
  lastTriggeredAt?: string;
  triggerCount?: number;
}

function RuleCard({
  rule,
  onToggle,
  onDelete,
  onTestRun,
}: {
  rule: AutomationRule;
  onToggle: () => void;
  onDelete: () => void;
  onTestRun: () => void;
}) {
  const trigger = TRIGGER_TYPES.find((t) => t.value === rule.triggerType);
  const TriggerIcon = trigger?.icon || Zap;
  const actions = rule.actions ? JSON.parse(rule.actions) : [];

  return (
    <Card
      className={`transition-all ${!rule.enabled ? "opacity-60" : ""}`}
      data-testid={`rule-card-${rule.id}`}
    >
      {" "}
      <CardContent className="p-5">
        {" "}
        <div className="flex items-start gap-4">
          {" "}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${rule.enabled ? "bg-primary/10" : "bg-muted"}`}
          >
            {" "}
            <TriggerIcon
              className={`h-5 w-5 ${rule.enabled ? "text-primary" : "text-muted-foreground"}`}
            />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {" "}
              <span className="text-sm font-semibold">{rule.name}</span>{" "}
              <Badge variant={rule.enabled ? "default" : "secondary"} className="text-[10px]">
                {" "}
                {rule.enabled ? "Active" : "Disabled"}
              </Badge>{" "}
              {trigger?.hub && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-blue-500/5 text-blue-600 border-blue-200"
                  data-testid={`badge-hub-${rule.id}`}
                >
                  {" "}
                  {trigger.hub} Hub
                </Badge>
              )}
            </div>{" "}
            {rule.description && (
              <p className="text-xs text-muted-foreground mb-2">{rule.description}</p>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
              {" "}
              <Badge variant="outline" className="text-[10px]">
                {" "}
                Trigger: {trigger?.label || rule.triggerType}
              </Badge>{" "}
              <ArrowRight className="h-3 w-3" />{" "}
              {actions.length > 0 ? (
                actions.map((a: any, i: number) => (
                  <Badge key={i} variant="outline" className="text-[10px]">
                    {" "}
                    {ACTION_TYPES.find((at) => at.value === a.type)?.label || a.type}
                  </Badge>
                ))
              ) : (
                <Badge variant="outline" className="text-[10px]">
                  No actions
                </Badge>
              )}
            </div>{" "}
            {rule.lastTriggeredAt && (
              <span className="text-[10px] text-muted-foreground/60 mt-1 block">
                {" "}
                Last triggered: {new Date(rule.lastTriggeredAt).toLocaleDateString()} • Triggered{" "}
                {rule.triggerCount || 0} times
              </span>
            )}
          </div>{" "}
          <div className="flex items-center gap-2 shrink-0">
            {" "}
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={onTestRun}
              disabled={!rule.enabled}
              data-testid={`button-test-rule-${rule.id}`}
            >
              {" "}
              <Zap className="h-3 w-3 mr-1" /> Test Run
            </Button>{" "}
            <Switch
              checked={rule.enabled}
              onCheckedChange={onToggle}
              data-testid={`switch-rule-${rule.id}`}
            />{" "}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground"
              onClick={onDelete}
              data-testid={`button-delete-rule-${rule.id}`}
            >
              {" "}
              <Trash2 className="h-4 w-4" />{" "}
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export function AutomationRulesManagerContent() {
  return <AutomationRulesManager />;
}

export default function AutomationRulesManager() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newRule, setNewRule] = useState({
    name: "",
    triggerType: "dsar_sla_breach",
    actionType: "send_notification",
  });

  const {
    data: rules = [],
    isLoading,
    isError,
  } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automation-rules"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/automation-rules", {
        name: newRule.name,
        description: newRule.description,
        triggerType: newRule.triggerType,
        actions: JSON.stringify([{ type: newRule.actionType }]),
        enabled: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      setShowCreateDialog(false);
      setNewRule({ name: "", triggerType: "dsar_sla_breach", actionType: "send_notification" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/automation-rules/${id}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/automation-rules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
    },
  });

  const testRunMutation = useMutation({
    mutationFn: async (rule: AutomationRule) => {
      const actions = rule.actions ? JSON.parse(rule.actions) : [];
      const actionType = actions[0]?.type || "create_task";
      const res = await apiRequest("POST", "/api/automation/actions/execute", {
        actionType,
        targetId: rule.id,
        context: { ruleName: rule.name, triggerType: rule.triggerType, testRun: true },
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/automation/impact-summary"] });
    },
  });

  const activeCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="space-y-6" data-testid="automation-rules-page">
      {" "}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            {" "}
            <Zap className="h-6 w-6 text-primary" /> Workflow Automation Rules
          </h1>{" "}
          <p className="text-sm text-muted-foreground mt-1">
            Define automated responses to compliance events
          </p>{" "}
        </div>{" "}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-create-rule">
              {" "}
              <Plus className="h-4 w-4 mr-1" /> Create Rule
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="sm:max-w-lg">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Automation Rule</DialogTitle>{" "}
              <DialogDescription>
                Define a trigger and action for automated compliance workflows
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="space-y-4 py-4">
              {" "}
              <div>
                {" "}
                <Label className="text-xs mb-1.5 block">Rule Name</Label>{" "}
                <Input
                  value={newRule.name}
                  onChange={(e) => setNewRule((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Auto-escalate breached DSARs"
                  data-testid="input-rule-name"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs mb-1.5 block">Description</Label>{" "}
                <Textarea
                  value={newRule.description}
                  onChange={(e) => setNewRule((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="What does this rule do?"
                  rows={2}
                  data-testid="input-rule-description"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs mb-1.5 block">When This Happens (Trigger)</Label>{" "}
                <Select
                  value={newRule.triggerType}
                  onValueChange={(v) => setNewRule((prev) => ({ ...prev, triggerType: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-trigger-type">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {TRIGGER_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <span>{t.label}</span>{" "}
                        </div>{" "}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <p className="text-[10px] text-muted-foreground mt-1">
                  {" "}
                  {TRIGGER_TYPES.find((t) => t.value === newRule.triggerType)?.description}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-xs mb-1.5 block">Then Do This (Action)</Label>{" "}
                <Select
                  value={newRule.actionType}
                  onValueChange={(v) => setNewRule((prev) => ({ ...prev, actionType: v }))}
                >
                  {" "}
                  <SelectTrigger data-testid="select-action-type">
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    {ACTION_TYPES.map((a) => (
                      <SelectItem key={a.value} value={a.value}>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <span>{a.label}</span>{" "}
                        </div>{" "}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
                <p className="text-[10px] text-muted-foreground mt-1">
                  {" "}
                  {ACTION_TYPES.find((a) => a.value === newRule.actionType)?.description}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <DialogFooter>
              {" "}
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>{" "}
              <Button
                onClick={() => createMutation.mutate()}
                disabled={!newRule.name || createMutation.isPending}
                data-testid="button-save-rule"
              >
                {" "}
                {createMutation.isPending ? "Creating..." : "Create Rule"}
              </Button>{" "}
            </DialogFooter>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid grid-cols-3 gap-3">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4 text-center">
            {" "}
            <p className="text-2xl font-bold">{rules.length}</p>{" "}
            <p className="text-xs text-muted-foreground">Total Rules</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4 text-center">
            {" "}
            <p className="text-2xl font-bold text-green-500">{activeCount}</p>{" "}
            <p className="text-xs text-muted-foreground">Active</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4 text-center">
            {" "}
            <p className="text-2xl font-bold text-muted-foreground">
              {rules.length - activeCount}
            </p>{" "}
            <p className="text-xs text-muted-foreground">Disabled</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="space-y-3">
          {" "}
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="h-16 animate-pulse bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : rules.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="p-12 text-center">
            {" "}
            <Zap className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />{" "}
            <p className="text-muted-foreground mb-1">No automation rules configured</p>{" "}
            <p className="text-xs text-muted-foreground/60 mb-4">
              Create your first rule to automate
            </p>{" "}
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
              data-testid="button-create-first-rule"
            >
              {" "}
              <Plus className="h-4 w-4 mr-1" /> Create First Rule
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-3">
          {" "}
          {rules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              onToggle={() => toggleMutation.mutate(rule.id)}
              onDelete={() => deleteMutation.mutate(rule.id)}
              onTestRun={() => testRunMutation.mutate(rule)}
            />
          ))}
        </div>
      )}
      <Card className="border-primary/10 bg-primary/[0.02]">
        {" "}
        <CardContent className="p-5">
          {" "}
          <div className="flex items-start gap-3">
            {" "}
            <Settings className="h-5 w-5 text-primary mt-0.5" />{" "}
            <div>
              {" "}
              <p className="text-sm font-semibold">Automation Engine</p>{" "}
              <p className="text-xs text-muted-foreground mt-0.5">
                Rules are evaluated on a scheduled basis
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <CrossFeatureLinks
        links={[
          FEATURE_LINKS.incidentResponse,
          FEATURE_LINKS.dsarManagement,
          FEATURE_LINKS.riskAssessment,
          FEATURE_LINKS.complianceCalendar,
        ]}
      />{" "}
    </div>
  );
}
