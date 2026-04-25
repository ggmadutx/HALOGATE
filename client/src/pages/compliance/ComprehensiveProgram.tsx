import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Download,
  Filter,
  Search,
  ExternalLink,
  TrendingUp,
  Target,
  Award,
  FileCheck,
  Activity,
  Zap,
  ShieldAlert,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { useComprehensiveProgram, useAppStorage } from "@/hooks/useAppStorage";
import { fetchWithCsrf } from "@/lib/queryClient";
import {
  type ProgramPriority,
  getProgramPriorityBadgeVariant,
  getProgramPriorityLabel,
} from "@shared/status-enums";

interface ProgramItem {
  id: string;
  title: string;
  description: string;
  priority: "critical" | "high" | "medium";
  category:
    | "governance"
    | "policies"
    | "technical_controls"
    | "operations"
    | "monitoring"
    | "audit_prep"
    | "legal";
  estimatedEffort: string;
  frameworks: string[];
  guidanceLink?: string;
  templateLink?: string;
  automatable: boolean;
  dependencies?: string[];
}

interface GeneratedProgram {
  title: string;
  description: string;
  totalItems: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  estimatedTimelineWeeks: number;
  items: ProgramItem[];
  itemsByCategory: Record<string, ProgramItem[]>;
  itemsByPriority: Record<string, ProgramItem[]>;
  roadmap: {
    phase1_critical: ProgramItem[];
    phase2_high: ProgramItem[];
    phase3_medium: ProgramItem[];
  };
}

const priorityIconMap: Record<string, typeof AlertTriangle> = {
  critical: AlertTriangle,
  high: TrendingUp,
  medium: Target,
};

const categoryLabels: Record<string, string> = {
  governance: "Governance",
  policies: "Policies",
  technical_controls: "Technical Controls",
  operations: "Operations",
  monitoring: "Monitoring",
  audit_prep: "Audit Prep",
  legal: "Legal",
};

export default function ComprehensiveProgram() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();

  // Use centralized storage hooks
  const [program, setProgram] = useComprehensiveProgram<GeneratedProgram>();
  const [completedItemsArray, setCompletedItemsArray] = useAppStorage<string[]>(
    "completedProgramItems",
    [],
    "local",
  );

  // Convert array to Set for easier manipulation
  const completedItems = new Set(completedItemsArray);
  const setCompletedItems = (newSet: Set<string>) => {
    setCompletedItemsArray(Array.from(newSet));
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [view, setView] = useState<"roadmap" | "category" | "all" | "pulse">("pulse");
  const [evidenceDialogOpen, setEvidenceDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ProgramItem | null>(null);

  const governanceTasksQuery = useQuery({
    queryKey: ["/api/governance/tasks"],
  });

  const policiesQuery = useQuery({
    queryKey: ["/api/governance/policies"],
  });

  const toggleItemComplete = (itemId: string) => {
    const item = program?.items.find((i) => i.id === itemId);
    const isCurrentlyCompleted = completedItems.has(itemId);

    // Update completion status
    setCompletedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });

    // If marking as complete AND it's an evidence-worthy category, offer to create evidence
    if (!isCurrentlyCompleted && item && shouldPromptForEvidence(item)) {
      setSelectedItem(item);
      setEvidenceDialogOpen(true);
    }
  };

  // Determine if item should prompt for evidence creation
  const shouldPromptForEvidence = (item: ProgramItem): boolean => {
    // Only prompt for specific categories that typically need audit evidence
    const evidenceCategories = ["policies", "technical_controls", "audit_prep", "governance"];
    return evidenceCategories.includes(item.category);
  };

  // Handle evidence creation
  const handleCreateEvidence = async () => {
    if (!selectedItem) return;

    try {
      // Infer collection frequency based on category
      const frequency =
        selectedItem.category === "policies"
          ? "annual"
          : selectedItem.priority === "critical"
            ? "quarterly"
            : "annual";

      // Create evidence requirement
      const response = await fetchWithCsrf("/api/evidence/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: `Evidence: ${selectedItem.title}`,
          description: `Audit evidence for${selectedItem.title}.${selectedItem.description}`,
          regulation: selectedItem.frameworks[0] || "General",
          requirementCode: selectedItem.id,
          collectionFrequency: frequency,
          status: "completed",
          completionDate: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        toast({
          title: "Evidence Created! 🎉",
          description: `Audit evidence recorded for "${selectedItem.title}"`,
        });
      }
    } catch (error) {
      console.error("Failed to create evidence:", error);
      toast({
        title: "Evidence Creation Failed",
        description: "Could not create evidence requirement",
        variant: "destructive",
      });
    } finally {
      setEvidenceDialogOpen(false);
      setSelectedItem(null);
    }
  };

  const exportMutation = useMutation({
    mutationFn: async (format: "csv" | "json") => {
      const response = await fetchWithCsrf("/api/comprehensive-program/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ program, format }),
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `compliance-program.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
  });

  if (!program) {
    return (
      <div className="container mx-auto p-6">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>No Program Generated</CardTitle>{" "}
            <CardDescription>Complete the security questionnaire to generate</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Button onClick={() => navigate("/security-questionnaire")}>
              {" "}
              Go to Questionnaire
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  // Calculate progress
  const completionPercentage = Math.round((completedItems.size / program.totalItems) * 100);
  const criticalCompleted = program.roadmap.phase1_critical.filter((i) =>
    completedItems.has(i.id),
  ).length;
  const highCompleted = program.roadmap.phase2_high.filter((i) => completedItems.has(i.id)).length;
  const mediumCompleted = program.roadmap.phase3_medium.filter((i) =>
    completedItems.has(i.id),
  ).length;

  // Filter items
  const filteredItems = program.items.filter((item) => {
    if (
      searchTerm &&
      !item.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !item.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    if (filterPriority !== "all" && item.priority !== filterPriority) return false;
    if (filterCategory !== "all" && item.category !== filterCategory) return false;
    return true;
  });

  const renderItem = (item: ProgramItem) => {
    const isCompleted = completedItems.has(item.id);
    const priorityValue = (item.priority as ProgramPriority) || "medium";
    const PriorityIcon = priorityIconMap[item.priority] || Target;
    const variant = getProgramPriorityBadgeVariant(priorityValue);
    const label = getProgramPriorityLabel(priorityValue);

    return (
      <Card key={item.id} className={`mb-4 ${isCompleted ? "opacity-60" : ""}`}>
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex items-start gap-3">
            {" "}
            <Checkbox
              checked={isCompleted}
              onCheckedChange={() => toggleItemComplete(item.id)}
              className="mt-1"
            />{" "}
            <div className="flex-1">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <Badge variant={variant}>
                  {" "}
                  <PriorityIcon className="w-3 h-3 mr-1" /> {label}
                </Badge>{" "}
                <Badge variant="outline">{categoryLabels[item.category]}</Badge>{" "}
                {item.automatable && <Badge variant="secondary">Automatable</Badge>}
              </div>{" "}
              <CardTitle className={`text-lg ${isCompleted ? "line-through" : ""}`}>
                {" "}
                {item.title}
              </CardTitle>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground mb-3">{item.description}</p>{" "}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            {" "}
            <div className="flex items-center gap-1">
              {" "}
              <Clock className="w-4 h-4" /> {item.estimatedEffort}
            </div>{" "}
            {item.frameworks.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap">
                {" "}
                <Award className="w-4 h-4" />{" "}
                {item.frameworks.map((fw) => (
                  <Badge key={fw} variant="outline" className="text-xs">
                    {" "}
                    {fw}
                  </Badge>
                ))}
              </div>
            )}
          </div>{" "}
          {(item.guidanceLink || item.templateLink) && (
            <div className="flex gap-2 mt-3">
              {" "}
              {item.guidanceLink && (
                <Button variant="outline" size="sm" asChild>
                  <a href={item.guidanceLink}>
                    {" "}
                    <ExternalLink className="w-3 h-3 mr-1" /> Guidance
                  </a>
                </Button>
              )}
              {item.templateLink && (
                <Button variant="outline" size="sm" asChild>
                  <a href={item.templateLink}>
                    {" "}
                    <ExternalLink className="w-3 h-3 mr-1" /> Template
                  </a>
                </Button>
              )}
            </div>
          )}
        </CardContent>{" "}
      </Card>
    );
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {" "}
      <PageBreadcrumb className="mb-4" /> {/* Header */}
      <div className="mb-6">
        {" "}
        <h1 className="text-2xl font-bold mb-2">{program.title}</h1>{" "}
        <p className="text-muted-foreground">{program.description}</p>{" "}
      </div>{" "}
      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold mb-2">{completionPercentage}%</div>{" "}
            <Progress value={completionPercentage} />{" "}
            <p className="text-xs text-muted-foreground mt-2">
              {" "}
              {completedItems.size} of {program.totalItems} items
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              {" "}
              <AlertTriangle className="w-4 h-4 text-destructive" /> Critical
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {criticalCompleted}/{program.criticalCount}
            </div>{" "}
            <Progress
              value={(criticalCompleted / program.criticalCount) * 100}
              className="mt-2"
            />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              {" "}
              <TrendingUp className="w-4 h-4 text-warning" /> High
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {highCompleted}/{program.highCount}
            </div>{" "}
            <Progress value={(highCompleted / program.highCount) * 100} className="mt-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-3">
            {" "}
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              {" "}
              <Target className="w-4 h-4" /> Medium
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {mediumCompleted}/{program.mediumCount}
            </div>{" "}
            <Progress value={(mediumCompleted / program.mediumCount) * 100} className="mt-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Filters and Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        {" "}
        <div className="flex-1 min-w-[200px]">
          {" "}
          <div className="relative">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />{" "}
          </div>{" "}
        </div>{" "}
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          {" "}
          <SelectTrigger className="w-[150px]">
            {" "}
            <SelectValue placeholder="Priority" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Priorities</SelectItem>{" "}
            <SelectItem value="critical">Critical</SelectItem>{" "}
            <SelectItem value="high">High</SelectItem>{" "}
            <SelectItem value="medium">Medium</SelectItem>{" "}
          </SelectContent>{" "}
        </Select>{" "}
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          {" "}
          <SelectTrigger className="w-[180px]">
            {" "}
            <SelectValue placeholder="Category" />{" "}
          </SelectTrigger>{" "}
          <SelectContent>
            {" "}
            <SelectItem value="all">All Categories</SelectItem>{" "}
            {Object.entries(categoryLabels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>{" "}
        </Select>{" "}
        <Button
          variant="outline"
          onClick={() => exportMutation.mutate("csv")}
          disabled={exportMutation.isPending}
        >
          {" "}
          <Download className="w-4 h-4 mr-2" /> Export CSV
        </Button>{" "}
        <Button
          variant="outline"
          onClick={() => exportMutation.mutate("json")}
          disabled={exportMutation.isPending}
        >
          {" "}
          <Download className="w-4 h-4 mr-2" /> Export JSON
        </Button>{" "}
      </div>{" "}
      {/* Content Tabs */}
      <Tabs value={view} onValueChange={(v) => setView(v as any)}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="pulse" className="gap-2">
            {" "}
            <Activity className="h-4 w-4" /> Governance Pulse{" "}
          </TabsTrigger>{" "}
          <TabsTrigger value="roadmap">Implementation Roadmap</TabsTrigger>{" "}
          <TabsTrigger value="category">By Category</TabsTrigger>{" "}
          <TabsTrigger value="all">All Items</TabsTrigger>{" "}
        </TabsList>
        <TabsContent value="pulse" className="mt-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Policy Lifecycle Pulse
                </CardTitle>
                <CardDescription>Policies requiring review or expiring soon</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {policiesQuery.data?.slice(0, 5).map((policy: any) => (
                    <div
                      key={policy.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <div>
                        <h4 className="font-medium text-sm">{policy.title}</h4>
                        <p className="text-xs text-muted-foreground">
                          Version {policy.version} • {policy.type}
                        </p>
                      </div>
                      <Badge variant={policy.status === "published" ? "outline" : "secondary"}>
                        {policy.status}
                      </Badge>
                    </div>
                  )) || (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No policies detected
                    </div>
                  )}
                </div>
                <Button variant="ghost" className="w-full mt-4 text-xs" asChild>
                  <Link href="/policy-workspace">Manage All Policies</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Remediation Velocity
                </CardTitle>
                <CardDescription>Active roadmap tasks from gap assessments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {governanceTasksQuery.data?.slice(0, 5).map((task: any) => (
                    <div key={task.id} className="p-3 border rounded-md space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">{task.title}</h4>
                        <Badge
                          variant={task.isCompleted ? "outline" : "destructive"}
                          className="text-[10px]"
                        >
                          {task.phase}
                        </Badge>
                      </div>
                      <Progress value={task.isCompleted ? 100 : 35} className="h-1" />
                    </div>
                  )) || (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No active remediation tasks
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-primary" />
                Sovereign Oversight
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4">
                  <div className="text-2xl font-bold text-primary">
                    {policiesQuery.data?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Active Policies</div>
                </div>
                <div className="text-center p-4">
                  <div className="text-2xl font-bold text-primary">
                    {governanceTasksQuery.data?.filter((t: any) => t.isCompleted).length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Tasks Remediated</div>
                </div>
                <div className="text-center p-4">
                  <div className="text-2xl font-bold text-primary">100%</div>
                  <div className="text-xs text-muted-foreground mt-1">Audit Readiness</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="roadmap" className="mt-6">
          {" "}
          <Accordion type="single" collapsible defaultValue="phase1">
            {" "}
            <AccordionItem value="phase1">
              {" "}
              <AccordionTrigger>
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Badge variant="destructive">Phase 1: Critical</Badge>{" "}
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    {criticalCompleted}/{program.criticalCount} completed
                  </span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent>
                {" "}
                <div className="pl-6 pt-4">
                  {" "}
                  {program.roadmap.phase1_critical.map(renderItem)}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="phase2">
              {" "}
              <AccordionTrigger>
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Badge variant="warning">Phase 2: High Priority</Badge>{" "}
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    {highCompleted}/{program.highCount} completed
                  </span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent>
                {" "}
                <div className="pl-6 pt-4"> {program.roadmap.phase2_high.map(renderItem)}</div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="phase3">
              {" "}
              <AccordionTrigger>
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Badge variant="secondary">Phase 3: Medium Priority</Badge>{" "}
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    {mediumCompleted}/{program.mediumCount} completed
                  </span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent>
                {" "}
                <div className="pl-6 pt-4">
                  {" "}
                  {program.roadmap.phase3_medium.map(renderItem)}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
          </Accordion>{" "}
        </TabsContent>{" "}
        <TabsContent value="category" className="mt-6">
          {" "}
          {Object.entries(program.itemsByCategory).map(([category, items]) => (
            <div key={category} className="mb-6">
              {" "}
              <h3 className="text-lg font-semibold mb-3">{categoryLabels[category]}</h3>{" "}
              {items.map(renderItem)}
            </div>
          ))}
        </TabsContent>{" "}
        <TabsContent value="all" className="mt-6">
          {" "}
          {filteredItems.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <p className="text-center text-muted-foreground">
                  {" "}
                  No items match your filters
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            filteredItems.map(renderItem)
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Evidence Creation Dialog */}
      <AlertDialog open={evidenceDialogOpen} onOpenChange={setEvidenceDialogOpen}>
        {" "}
        <AlertDialogContent>
          {" "}
          <AlertDialogHeader>
            {" "}
            <AlertDialogTitle className="flex items-center gap-2">
              {" "}
              <FileCheck className="w-5 h-5 text-green-600" /> Create Audit Evidence?
            </AlertDialogTitle>{" "}
            <AlertDialogDescription>
              {" "}
              Great work completing "{selectedItem?.title}"!
              <br />
              <br /> Create an evidence requirement to track this for audit purposes? This will:
              <ul className="list-disc pl-5 mt-2 space-y-1">
                {" "}
                <li>Record completion timestamp for auditor review</li>{" "}
                <li>Link to {selectedItem?.frameworks.join(", ")} requirements</li>{" "}
                <li>
                  Track renewal based on{" "}
                  {selectedItem?.category === "policies"
                    ? "annual"
                    : selectedItem?.priority === "critical"
                      ? "quarterly"
                      : "annual"}{" "}
                  schedule
                </li>{" "}
                <li>Help you maintain audit readiness</li>{" "}
              </ul>{" "}
            </AlertDialogDescription>{" "}
          </AlertDialogHeader>{" "}
          <AlertDialogFooter>
            {" "}
            <AlertDialogCancel>Skip for Now</AlertDialogCancel>{" "}
            <AlertDialogAction onClick={handleCreateEvidence}>
              {" "}
              Create Evidence
            </AlertDialogAction>{" "}
          </AlertDialogFooter>{" "}
        </AlertDialogContent>{" "}
      </AlertDialog>{" "}
    </div>
  );
}
