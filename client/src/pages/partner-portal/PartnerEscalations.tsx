import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ResellerEscalation } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EscalationPerformanceMetrics from "@/components/partner/EscalationPerformanceMetrics";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle2,
  Plus,
  FileText,
  Headphones,
  Eye,
  XCircle,
  Route,
  Shield,
  CreditCard,
  Scale,
  Lock,
  Puzzle,
  GraduationCap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInMinutes, differenceInHours } from "date-fns";
import {
  type EscalationSeverity,
  type EscalationStatus,
  getEscalationSeverityBadgeVariant,
  getEscalationBadgeVariant,
  getEscalationSeverityLabel,
  getEscalationLabel,
} from "@shared/status-enums";

type IssueType = "technical" | "billing" | "compliance" | "security" | "integration" | "training";

interface RoutingRule {
  label: string;
  icon: typeof Shield;
  suggestedPriority: "p1_critical" | "p2_high" | "p3_normal";
  handler: string;
  team: string;
  color: string;
}

const routingRules: Record<IssueType, RoutingRule> = {
  technical: {
    label: "Technical",
    icon: Puzzle,
    suggestedPriority: "p2_high",
    handler: "Platform Engineering",
    team: "tech-support",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  billing: {
    label: "Billing",
    icon: CreditCard,
    suggestedPriority: "p3_normal",
    handler: "Finance & Billing",
    team: "billing-ops",
    color: "bg-green-500/10 text-green-600 dark:text-green-400",
  },
  compliance: {
    label: "Compliance",
    icon: Scale,
    suggestedPriority: "p2_high",
    handler: "Compliance Team",
    team: "compliance-ops",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  security: {
    label: "Security",
    icon: Lock,
    suggestedPriority: "p1_critical",
    handler: "Security Operations",
    team: "security-ops",
    color: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  integration: {
    label: "Integration",
    icon: Puzzle,
    suggestedPriority: "p2_high",
    handler: "Integration Support",
    team: "integrations",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  training: {
    label: "Training",
    icon: GraduationCap,
    suggestedPriority: "p3_normal",
    handler: "Customer Success",
    team: "customer-success",
    color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
};

// Severity icon and metadata mappings
const severityIconMap: Record<string, typeof AlertTriangle> = {
  p1_critical: AlertTriangle,
  p2_high: AlertCircle,
  p3_normal: FileText,
};

const severityMetadataMap: Record<string, { sla: string; description: string }> = {
  p1_critical: {
    sla: "Immediate priority",
    description: "Sub-tenant entirely offline / Data integrity issue",
  },
  p2_high: {
    sla: "High priority",
    description: "Major feature broken for all sub-tenant users",
  },
  p3_normal: {
    sla: "Standard priority",
    description: "Minor bug / Technical question",
  },
};

const tier1Checks = [
  { id: "connectivity", label: "Verified client has internet connectivity" },
  { id: "browser", label: "Tested in multiple browsers (Chrome, Firefox, Safari)" },
  { id: "reproduction", label: "Attempted to reproduce the issue independently" },
  { id: "status", label: "Checked Halogate status page for known issues" },
];

function getSLAStatus(deadline: Date, status: string) {
  if (["resolved", "closed", "rejected"].includes(status)) {
    return { text: "Closed", color: "text-muted-foreground", urgent: false };
  }

  const now = new Date();
  const diff = deadline.getTime() - now.getTime();

  if (diff < 0) {
    const overdueMins = Math.abs(differenceInMinutes(deadline, now));
    if (overdueMins >= 60) {
      return {
        text: `${Math.floor(overdueMins / 60)}h overdue`,
        color: "text-destructive",
        urgent: true,
      };
    }
    return { text: `${overdueMins}m overdue`, color: "text-destructive", urgent: true };
  }

  const minsRemaining = differenceInMinutes(deadline, now);
  if (minsRemaining < 60) {
    return { text: `${minsRemaining}m left`, color: "text-amber-500", urgent: true };
  }

  const hoursRemaining = differenceInHours(deadline, now);
  return { text: `${hoursRemaining}h left`, color: "text-green-500", urgent: false };
}

export default function PartnerEscalations() {
  const {
    data: escalations = [],
    isLoading,
    isError,
  } = useQuery<ResellerEscalation[]>({
    queryKey: ["/api/partner-escalations"],
  });
  const [viewingEscalation, setViewingEscalation] = useState<ResellerEscalation | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [selectedSeverity, setSelectedSeverity] = useState<string>("");
  const [selectedIssueType, setSelectedIssueType] = useState<IssueType | "">("");
  const { toast } = useToast();

  const currentRouting = selectedIssueType ? routingRules[selectedIssueType] : null;

  const handleIssueTypeChange = (value: IssueType) => {
    setSelectedIssueType(value);
    const routing = routingRules[value];
    setSelectedSeverity(routing.suggestedPriority);
  };

  const allChecked = tier1Checks.every((check) => checkedItems.includes(check.id));

  const handleCheckChange = (checkId: string, checked: boolean) => {
    if (checked) {
      setCheckedItems([...checkedItems, checkId]);
    } else {
      setCheckedItems(checkedItems.filter((id) => id !== checkId));
    }
  };

  const handleSubmitEscalation = () => {
    if (!allChecked) {
      toast({
        title: "Tier 1 Verification Required",
        description: "Please complete all verification steps before escalating",
        variant: "destructive",
      });
      return;
    }

    const routingInfo = selectedIssueType ? routingRules[selectedIssueType] : null;
    toast({
      title: "Escalation Submitted",
      description: routingInfo
        ? `Routed to ${routingInfo.handler} with ${getEscalationSeverityLabel(selectedSeverity as EscalationSeverity) || "assigned"} priority.`
        : "Your escalation submitted and will be reviewed shortly.",
    });
    setIsDialogOpen(false);
    setCheckedItems([]);
    setSelectedSeverity("");
    setSelectedIssueType("");
  };

  const openEscalations = escalations.filter(
    (e) => !["resolved", "closed", "rejected"].includes(e.status),
  ).length;

  const resolvedThisMonth = escalations.filter((e) => e.status === "resolved").length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-escalations-title">
            {" "}
            Support Escalations
          </h1>{" "}
          <p className="text-muted-foreground">Submit and track support escalations for</p>{" "}
        </div>{" "}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-new-escalation">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Escalation
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create New Escalation</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Submit a support escalation for platform-level issues affecting your clients
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="grid gap-4 py-4">
              {" "}
              <Card className="border-amber-500/50" data-testid="card-tier1-verification">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-amber-500" /> Tier 1 Verification
                    (Required)
                  </CardTitle>{" "}
                  <CardDescription>
                    Confirm you have completed these steps before
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  {tier1Checks.map((check) => (
                    <div key={check.id} className="flex items-center space-x-2">
                      {" "}
                      <Checkbox
                        id={check.id}
                        checked={checkedItems.includes(check.id)}
                        onCheckedChange={(checked) =>
                          handleCheckChange(check.id, checked as boolean)
                        }
                        data-testid={`checkbox-${check.id}`}
                      />{" "}
                      <label
                        htmlFor={check.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {" "}
                        {check.label}
                      </label>{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="clientName">Client Name</Label>{" "}
                  <Input
                    id="clientName"
                    placeholder="Select client"
                    data-testid="input-client-name"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="issueType">Issue Type</Label>{" "}
                  <Select value={selectedIssueType} onValueChange={handleIssueTypeChange}>
                    {" "}
                    <SelectTrigger data-testid="select-issue-type">
                      {" "}
                      <SelectValue placeholder="Select issue type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Object.entries(routingRules).map(([key, config]) => {
                        const IssueIcon = config.icon;
                        return (
                          <SelectItem
                            key={key}
                            value={key}
                            data-testid={`select-issue-type-option-${key}`}
                          >
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <IssueIcon className="h-4 w-4" /> <span>{config.label}</span>{" "}
                            </div>{" "}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              {currentRouting && (
                <Card className="border-primary/30" data-testid="card-routing-preview">
                  {" "}
                  <CardContent className="p-4">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10">
                        {" "}
                        <Route className="h-4 w-4 text-primary" />{" "}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <p className="text-sm font-medium">Automatic Routing</p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          This escalation will be routed to{" "}
                          <span className="font-medium text-foreground">
                            {currentRouting.handler}
                          </span>{" "}
                        </p>{" "}
                      </div>{" "}
                      <Badge className={currentRouting.color} data-testid="badge-routing-handler">
                        {" "}
                        {currentRouting.team}
                      </Badge>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              )}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="severity">Severity</Label>{" "}
                  <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                    {" "}
                    <SelectTrigger data-testid="select-severity">
                      {" "}
                      <SelectValue placeholder="Select severity" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Object.entries(severityConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge className={config.color}>{config.label}</Badge>{" "}
                            <span className="text-xs text-muted-foreground">
                              SLA: {config.sla}
                            </span>{" "}
                          </div>{" "}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                  {selectedIssueType &&
                    selectedSeverity === routingRules[selectedIssueType].suggestedPriority && (
                      <p
                        className="text-xs text-muted-foreground"
                        data-testid="text-suggested-priority"
                      >
                        {" "}
                        Suggested based on issue type
                      </p>
                    )}
                </div>{" "}
              </div>{" "}
              {selectedSeverity && severityMetadataMap[selectedSeverity] && (
                <div className="p-3 rounded-lg bg-muted/50 text-sm">
                  {" "}
                  <p className="text-muted-foreground">
                    {" "}
                    {severityMetadataMap[selectedSeverity].description}
                  </p>{" "}
                </div>
              )}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="subject">Subject</Label>{" "}
                <Input
                  id="subject"
                  placeholder="Brief description of the issue"
                  data-testid="input-subject"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="endpoint">Affected Endpoint/Feature</Label>{" "}
                <Input
                  id="endpoint"
                  placeholder="e.g., /api/compliance/reports"
                  data-testid="input-endpoint"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="errorMessage">Error Message</Label>{" "}
                <Input
                  id="errorMessage"
                  placeholder="Exact error message received"
                  data-testid="input-error-message"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="steps">Steps to Reproduce</Label>{" "}
                <Textarea
                  id="steps"
                  placeholder="1. Navigate to...&#10;2. Click on...&#10;3. Error appears"
                  data-testid="textarea-steps"
                />{" "}
              </div>{" "}
            </div>{" "}
            <DialogFooter>
              {" "}
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-cancel"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={handleSubmitEscalation}
                disabled={!allChecked}
                data-testid="button-submit-escalation"
              >
                {" "}
                Submit Escalation
              </Button>{" "}
            </DialogFooter>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="card-open-escalations">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <AlertCircle className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-open-count">
                  {" "}
                  {openEscalations}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Open Escalations</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-resolved-escalations">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-resolved-count">
                  {" "}
                  {resolvedThisMonth}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Resolved This Month</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-avg-resolution">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <Clock className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-avg-resolution">
                  4.2h
                </p>{" "}
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="escalations" className="w-full" data-testid="tabs-escalations">
        {" "}
        <TabsList className="grid w-full grid-cols-2 max-w-md" data-testid="tabs-list">
          {" "}
          <TabsTrigger value="escalations" data-testid="tab-my-escalations">
            My Escalations
          </TabsTrigger>{" "}
          <TabsTrigger value="performance" data-testid="tab-performance">
            Performance Analytics
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="escalations" className="mt-6 space-y-6">
          {" "}
          <Card data-testid="card-escalations-list">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Headphones className="h-5 w-5 text-primary" /> My Escalations
              </CardTitle>{" "}
              <CardDescription>All escalations you have submitted</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Case #</TableHead> <TableHead>Severity</TableHead>{" "}
                    <TableHead>Subject</TableHead> <TableHead>Client</TableHead>{" "}
                    <TableHead>Routing</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>SLA</TableHead> <TableHead className="w-12"></TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {escalations.map((escalation) => {
                    const severityValue =
                      (escalation.severity as EscalationSeverity) || "p3_normal";
                    const statusValue = (escalation.status as EscalationStatus) || "submitted";
                    const severityVariant = getEscalationSeverityBadgeVariant(severityValue);
                    const severityLabel = getEscalationSeverityLabel(severityValue);
                    const sla = getSLAStatus(
                      escalation.slaDeadline ? new Date(escalation.slaDeadline as any) : new Date(),
                      escalation.status || "",
                    );
                    const SeverityIcon = severityIconMap[escalation.severity] || FileText;
                    const routing =
                      routingRules[escalation.issueType as IssueType] || routingRules.technical;
                    const RoutingIcon = routing.icon;

                    return (
                      <TableRow key={escalation.id} data-testid={`row-escalation-${escalation.id}`}>
                        {" "}
                        <TableCell
                          className="font-mono text-sm"
                          data-testid={`text-case-${escalation.id}`}
                        >
                          {" "}
                          {escalation.internalCaseNumber}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            variant={severityVariant}
                            data-testid={`badge-severity-${escalation.id}`}
                          >
                            {" "}
                            <SeverityIcon className="h-3 w-3 mr-1" /> {severityLabel}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div>
                            {" "}
                            <p
                              className="font-medium"
                              data-testid={`text-subject-${escalation.id}`}
                            >
                              {" "}
                              {escalation.subject}
                            </p>{" "}
                            <p className="text-sm text-muted-foreground truncate max-w-xs">
                              {" "}
                              {escalation.errorMessage}
                            </p>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-client-${escalation.id}`}>
                          {" "}
                          {escalation.clientName}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            className={routing.color}
                            data-testid={`badge-routing-${escalation.id}`}
                          >
                            {" "}
                            <RoutingIcon className="h-3 w-3 mr-1" /> {escalation.routedTo}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            variant={getEscalationBadgeVariant(statusValue)}
                            data-testid={`badge-status-${escalation.id}`}
                          >
                            {" "}
                            {getEscalationLabel(statusValue)}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            {sla.urgent && <Clock className="h-4 w-4 animate-pulse" />}
                            <span
                              className={`text-sm font-medium ${sla.color}`}
                              data-testid={`text-sla-${escalation.id}`}
                            >
                              {" "}
                              {sla.text}
                            </span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setViewingEscalation(escalation);
                              setViewDialogOpen(true);
                            }}
                            data-testid={`button-view-${escalation.id}`}
                          >
                            {" "}
                            <Eye className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    );
                  })}
                  {isError && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={8} className="text-center py-8 text-destructive">
                        {" "}
                        <div className="flex items-center justify-center gap-2">
                          {" "}
                          <AlertTriangle className="h-4 w-4" /> Failed to load escalations. Please
                          refresh.
                        </div>
                      </TableCell>{" "}
                    </TableRow>
                  )}
                  {!isError && escalations.length === 0 && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No escalations submitted yet.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-sla-info">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Clock className="h-5 w-5 text-primary" /> SLA Guidelines
              </CardTitle>{" "}
              <CardDescription>Response time commitments by severity level</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                {Object.entries(severityConfig).map(([key, config]) => {
                  const SeverityIcon = config.icon;
                  return (
                    <div key={key} className="p-4 rounded-lg bg-muted/50">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Badge className={config.color}>
                          {" "}
                          <SeverityIcon className="h-3 w-3 mr-1" /> {config.label}
                        </Badge>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground mb-2"> {config.description}</p>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Clock className="h-4 w-4 text-primary" />{" "}
                        <span className="font-medium">Response: {config.sla}</span>{" "}
                      </div>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="performance" className="mt-6">
          {" "}
          <EscalationPerformanceMetrics />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {viewingEscalation?.caseNumber} — {viewingEscalation?.subject}
            </DialogTitle>{" "}
            <DialogDescription>Escalation details and current status</DialogDescription>{" "}
          </DialogHeader>{" "}
          {viewingEscalation && (
            <div className="space-y-4 text-sm">
              {" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">Client</p>{" "}
                  <p className="font-medium">{viewingEscalation.clientName}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">Routed To</p>{" "}
                  <p className="font-medium">{viewingEscalation.routedTo}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">Severity</p>{" "}
                  <Badge variant={getEscalationSeverityBadgeVariant(viewingEscalation.severity)}>
                    {" "}
                    {getEscalationSeverityLabel(viewingEscalation.severity)}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">Status</p>{" "}
                  <Badge variant={getEscalationBadgeVariant(viewingEscalation.status)}>
                    {" "}
                    {getEscalationLabel(viewingEscalation.status)}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">Created</p>{" "}
                  <p className="font-medium">
                    {format(new Date(viewingEscalation.createdAt as any), "MMM d, yyyy h:mm a")}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground">SLA Deadline</p>{" "}
                  <p className="font-medium">
                    {viewingEscalation.slaDeadline
                      ? format(new Date(viewingEscalation.slaDeadline as any), "MMM d, yyyy h:mm a")
                      : "—"}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-muted-foreground mb-1">Error / Description</p>{" "}
                <p className="p-3 rounded-md bg-muted font-mono text-xs">
                  {viewingEscalation.errorMessage}
                </p>{" "}
              </div>{" "}
              {viewingEscalation.resolvedAt && (
                <div>
                  {" "}
                  <p className="text-muted-foreground">Resolved</p>{" "}
                  <p className="font-medium">
                    {format(new Date(viewingEscalation.resolvedAt as any), "MMM d, yyyy h:mm a")}
                  </p>{" "}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
