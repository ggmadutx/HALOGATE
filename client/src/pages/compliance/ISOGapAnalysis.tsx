import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronRight,
  Target,
  TrendingUp,
  Users,
  Building2,
  Cpu,
  FileText,
  Wrench,
} from "lucide-react";

interface SummaryData {
  total: number;
  met: number;
  gaps: number;
  criticalGaps: number;
  readinessScore: number;
  implemented: number;
  partial: number;
  notImplemented: number;
  notApplicable: number;
}

interface ISOControl {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryName: string;
  status: "implemented" | "partial" | "not_implemented" | "not_applicable";
  evidenceCount: number;
  priority: "high" | "medium" | "low";
  recommendedActions: string;
}

interface Category {
  id: string;
  name: string;
  totalControls: number;
  implemented: number;
  partial: number;
  notImplemented: number;
  notApplicable: number;
  coverage: number;
  controls: ISOControl[];
}

const categoryIcons: Record<string, typeof Shield> = {
  "A.5": Building2,
  "A.6": Users,
  "A.7": Shield,
  "A.8": Cpu,
};

function getStatusBadge(status: string) {
  switch (status) {
    case "implemented":
      return (
        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 no-default-hover-elevate no-default-active-elevate">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Implemented
        </Badge>
      );
    case "partial":
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20 no-default-hover-elevate no-default-active-elevate">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Partial
        </Badge>
      );
    case "not_implemented":
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20 no-default-hover-elevate no-default-active-elevate">
          <XCircle className="w-3 h-3 mr-1" />
          Not Implemented
        </Badge>
      );
    case "not_applicable":
      return (
        <Badge variant="secondary" className="no-default-hover-elevate no-default-active-elevate">
          N/A
        </Badge>
      );
    default:
      return null;
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case "high":
      return (
        <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20 no-default-hover-elevate no-default-active-elevate">
          High
        </Badge>
      );
    case "medium":
      return (
        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20 no-default-hover-elevate no-default-active-elevate">
          Medium
        </Badge>
      );
    case "low":
      return (
        <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20 no-default-hover-elevate no-default-active-elevate">
          Low
        </Badge>
      );
    default:
      return null;
  }
}

function CircularProgress({ value, size = 120 }: { value: number; size?: number }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  let color = "text-red-500";
  if (value >= 80) color = "text-emerald-500";
  else if (value >= 60) color = "text-amber-500";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {" "}
      <svg className="transform -rotate-90" width={size} height={size}>
        {" "}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted/30"
        />{" "}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={color}
        />{" "}
      </svg>{" "}
      <div className="absolute flex flex-col items-center">
        {" "}
        <span className="text-2xl font-bold" data-testid="text-overall-readiness-score">
          {value}%
        </span>{" "}
        <span className="text-xs text-muted-foreground">Ready</span>{" "}
      </div>{" "}
    </div>
  );
}

function CategorySection({ category }: { category: Category }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedControl, setSelectedControl] = useState<string | null>(null);
  const Icon = categoryIcons[category.id] || Shield;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      {" "}
      <Card>
        {" "}
        <CollapsibleTrigger asChild>
          <CardHeader
            className="cursor-pointer flex flex-row items-center justify-between gap-3 space-y-0 pb-3"
            data-testid={`button-toggle-category-${category.id}`}
          >
            {" "}
            <div className="flex items-center gap-3 flex-wrap">
              {" "}
              <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary/10">
                {" "}
                <Icon className="w-5 h-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <CardTitle className="text-base">
                  {category.name} ({category.id})
                </CardTitle>{" "}
                <p className="text-sm text-muted-foreground mt-0.5">
                  {" "}
                  {category.implemented}/{category.totalControls} controls met
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-4 flex-wrap">
              {" "}
              <div className="w-32">
                {" "}
                <div className="flex items-center justify-between mb-1">
                  {" "}
                  <span className="text-sm font-medium">{category.coverage}%</span>{" "}
                </div>{" "}
                <Progress value={category.coverage} className="h-2" />{" "}
              </div>{" "}
              {isOpen ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </div>{" "}
          </CardHeader>
        </CollapsibleTrigger>{" "}
        <CollapsibleContent>
          {" "}
          <CardContent className="pt-0">
            {" "}
            <div className="space-y-2">
              {" "}
              {category.controls.map((control) => (
                <div
                  key={control.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-md border flex-wrap"
                  data-testid={`card-control-${control.id}`}
                >
                  {" "}
                  <div className="flex items-center gap-3 min-w-0 flex-1 flex-wrap">
                    {" "}
                    <span className="text-sm font-mono font-medium text-muted-foreground whitespace-nowrap">
                      {control.id}
                    </span>{" "}
                    <span className="text-sm truncate">{control.name}</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2 flex-wrap">
                    {" "}
                    {getStatusBadge(control.status)}
                    {control.evidenceCount > 0 && (
                      <Badge
                        variant="outline"
                        className="no-default-hover-elevate no-default-active-elevate"
                      >
                        {" "}
                        <FileText className="w-3 h-3 mr-1" /> {control.evidenceCount}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      data-testid={`button-control-details-${control.id}`}
                      onClick={() =>
                        setSelectedControl(selectedControl === control.id ? null : control.id)
                      }
                    >
                      {" "}
                      {selectedControl === control.id ? "Hide Details" : "View Details"}
                    </Button>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </CollapsibleContent>{" "}
      </Card>{" "}
    </Collapsible>
  );
}

function GapRemediationPanel({ categories }: { categories: Category[] }) {
  const { toast } = useToast();
  const [remediationStarted, setRemediationStarted] = useState<Set<string>>(new Set());
  const gaps = categories
    .flatMap((c) => c.controls)
    .filter((c) => c.status === "not_implemented" || c.status === "partial")
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const statusOrder = { not_implemented: 0, partial: 1 };
      const pDiff = (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2);
      if (pDiff !== 0) return pDiff;
      return (
        (statusOrder[a.status as "not_implemented" | "partial"] ?? 1) -
        (statusOrder[b.status as "not_implemented" | "partial"] ?? 1)
      );
    });

  return (
    <div className="space-y-3">
      {" "}
      {gaps.map((gap) => (
        <Card key={gap.id}>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              {" "}
              <div className="flex-1 min-w-0">
                {" "}
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {" "}
                  <span className="font-mono text-sm font-medium">{gap.id}</span>{" "}
                  {getStatusBadge(gap.status)}
                  {getPriorityBadge(gap.priority)}
                </div>{" "}
                <p className="text-sm font-medium mb-1">{gap.name}</p>{" "}
                <p className="text-xs text-muted-foreground mb-2">{gap.description}</p>{" "}
                <div className="flex items-start gap-1.5">
                  {" "}
                  <Wrench className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />{" "}
                  <p className="text-xs text-muted-foreground">{gap.recommendedActions}</p>{" "}
                </div>{" "}
              </div>{" "}
              <Button
                size="sm"
                data-testid={`button-start-remediation-${gap.id}`}
                onClick={() => {
                  setRemediationStarted((prev) => new Set(prev).add(gap.id));
                  toast({
                    title: "Remediation Started",
                    description: `${gap.id}remediation plan has been initiated`,
                  });
                }}
              >
                {" "}
                {remediationStarted.has(gap.id) ? "In Progress" : "Start Remediation"}
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ))}
      {gaps.length === 0 && (
        <Card>
          {" "}
          <CardContent className="p-6 text-center">
            {" "}
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />{" "}
            <p className="text-sm text-muted-foreground">All controls are fully implemented</p>{" "}
          </CardContent>{" "}
        </Card>
      )}
    </div>
  );
}

function SummaryLoadingSkeleton() {
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center gap-6 flex-wrap">
        {" "}
        <Skeleton className="w-[120px] h-[120px] rounded-full" />{" "}
        <div className="space-y-2">
          {" "}
          <Skeleton className="h-6 w-60" /> <Skeleton className="h-4 w-80" />{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>{" "}
      <div className="space-y-4">
        {" "}
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>{" "}
    </div>
  );
}

export default function ISOGapAnalysis() {
  const { toast } = useToast();
  const [selectedControl, setSelectedControl] = useState<string | null>(null);
  const [remediationStarted, setRemediationStarted] = useState<Set<string>>(new Set());
  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<SummaryData>({
    queryKey: ["/api/iso-gap-analysis/summary"],
  });

  const {
    data: controlsData,
    isLoading: controlsLoading,
    isError: controlsError,
  } = useQuery<{ categories: Category[] }>({
    queryKey: ["/api/iso-gap-analysis/controls"],
  });

  const isLoading = summaryLoading || controlsLoading;
  const isError = summaryError || controlsError;

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        {" "}
        <SummaryLoadingSkeleton />{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  const categories = controlsData?.categories ?? [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {" "}
      <div className="flex items-center gap-6 flex-wrap">
        {" "}
        {summary && <CircularProgress value={summary.readinessScore} />}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2 flex-wrap">
            {" "}
            <Shield className="w-6 h-6 text-primary" /> ISO 27001:2022 Gap Analysis
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Annex A Control Coverage & Readiness Assessment
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Controls</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-total-controls">
                  {summary?.total ?? 0}
                </p>{" "}
              </div>{" "}
              <Target className="w-8 h-8 text-primary/40" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Controls Met</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-controls-met">
                  {summary?.met ?? 0}/{summary?.total ?? 0}
                </p>{" "}
              </div>{" "}
              <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 no-default-hover-elevate no-default-active-elevate">
                {" "}
                <CheckCircle2 className="w-3 h-3" />{" "}
              </Badge>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Gaps Identified</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-gaps-identified">
                  {summary?.gaps ?? 0}
                </p>{" "}
              </div>{" "}
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20 no-default-hover-elevate no-default-active-elevate">
                {" "}
                <AlertTriangle className="w-3 h-3" />{" "}
              </Badge>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Critical Gaps</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-critical-gaps">
                  {summary?.criticalGaps ?? 0}
                </p>{" "}
              </div>{" "}
              <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20 no-default-hover-elevate no-default-active-elevate">
                {" "}
                <XCircle className="w-3 h-3" />{" "}
              </Badge>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="controls" className="w-full">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="controls" data-testid="tab-controls">
            {" "}
            <TrendingUp className="w-4 h-4 mr-1.5" /> Control Categories
          </TabsTrigger>{" "}
          <TabsTrigger value="gaps" data-testid="tab-gaps">
            {" "}
            <AlertTriangle className="w-4 h-4 mr-1.5" /> Gap Remediation
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="controls" className="mt-4 space-y-4">
          {" "}
          {categories.map((category) => (
            <CategorySection key={category.id} category={category} />
          ))}
        </TabsContent>{" "}
        <TabsContent value="gaps" className="mt-4">
          {" "}
          <GapRemediationPanel categories={categories} />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
