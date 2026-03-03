import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Search,
  CheckCircle2,
  CheckCircle,
  AlertCircle,
  XCircle,
  ChevronDown,
  ChevronRight,
  List,
  Grid3X3,
  Scale,
  FileText,
  ArrowRight,
  Info,
} from "lucide-react";
import type { RegulatoryCrossReference } from "@shared/schema";

type EquivalenceLevel = "exact" | "substantial" | "partial" | "none";

const equivalenceLevelConfig: Record<EquivalenceLevel, { 
  label: string; 
  icon: typeof CheckCircle2;
  variant: "default" | "secondary" | "outline" | "destructive";
  className: string;
}> = {
  exact: { 
    label: "Exact", 
    icon: CheckCircle2, 
    variant: "default",
    className: "bg-green-600 dark:bg-green-700 text-white",
  },
  substantial: { 
    label: "Substantial", 
    icon: CheckCircle, 
    variant: "default",
    className: "bg-blue-600 dark:bg-blue-700 text-white",
  },
  partial: { 
    label: "Partial", 
    icon: AlertCircle, 
    variant: "default",
    className: "bg-amber-500 dark:bg-amber-600 text-white",
  },
  none: { 
    label: "None", 
    icon: XCircle, 
    variant: "destructive",
    className: "bg-red-600 dark:bg-red-700 text-white",
  },
};

function EquivalenceBadge({ level }: { level: string }) {
  const config = equivalenceLevelConfig[level as EquivalenceLevel] || equivalenceLevelConfig.none;
  const Icon = config.icon;
  
  return (
    <Badge className={`${config.className} gap-1`} data-testid={`badge-equivalence-${level}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}

function CrossReferenceCard({ 
  crossRef, 
  isExpanded, 
  onToggle 
}: { 
  crossRef: RegulatoryCrossReference;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <Card data-testid={`card-cross-reference-${crossRef.id}`}>
      <Collapsible open={isExpanded} onOpenChange={onToggle}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover-elevate">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="outline" data-testid={`badge-source-${crossRef.id}`}>
                    {crossRef.sourceRegulation}
                  </Badge>
                  <span className="text-muted-foreground">{crossRef.sourceArticle}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <Badge variant="outline" data-testid={`badge-target-${crossRef.id}`}>
                    {crossRef.targetRegulation}
                  </Badge>
                  <span className="text-muted-foreground">{crossRef.targetArticle}</span>
                </div>
                <CardTitle className="text-base">
                  {crossRef.sourceRequirement}
                </CardTitle>
                {crossRef.sourceDescription && (
                  <CardDescription className="mt-1 line-clamp-2">
                    {crossRef.sourceDescription}
                  </CardDescription>
                )}
              </div>
              <div className="flex items-center gap-2">
                <EquivalenceBadge level={crossRef.equivalenceLevel} />
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Source Requirement
                </h4>
                <div className="rounded-md bg-muted/50 p-3">
                  <p className="font-medium">{crossRef.sourceRequirement}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {crossRef.sourceRegulation} - {crossRef.sourceArticle}
                  </p>
                  {crossRef.sourceDescription && (
                    <p className="text-sm mt-2">{crossRef.sourceDescription}</p>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Target Requirement
                </h4>
                <div className="rounded-md bg-muted/50 p-3">
                  <p className="font-medium">{crossRef.targetRequirement}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {crossRef.targetRegulation} - {crossRef.targetArticle}
                  </p>
                  {crossRef.targetDescription && (
                    <p className="text-sm mt-2">{crossRef.targetDescription}</p>
                  )}
                </div>
              </div>
            </div>
            
            {crossRef.differences && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Scale className="h-4 w-4 text-muted-foreground" />
                  Key Differences
                </h4>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                  {crossRef.differences}
                </p>
              </div>
            )}
            
            {crossRef.additionalRequirements && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  Additional Requirements
                </h4>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                  {crossRef.additionalRequirements}
                </p>
              </div>
            )}
            
            {crossRef.implementationGuidance && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  Implementation Guidance
                </h4>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                  {crossRef.implementationGuidance}
                </p>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export default function RegulatoryCrossReference() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [targetFilter, setTargetFilter] = useState<string>("all");
  const [equivalenceFilter, setEquivalenceFilter] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const { data: crossReferences, isLoading } = useQuery<RegulatoryCrossReference[]>({
    queryKey: ["/api/enterprise/cross-references"],
  });

  const uniqueSourceRegulations = useMemo(() => {
    if (!crossReferences) return [];
    return Array.from(new Set(crossReferences.map(cr => cr.sourceRegulation))).sort();
  }, [crossReferences]);

  const uniqueTargetRegulations = useMemo(() => {
    if (!crossReferences) return [];
    return Array.from(new Set(crossReferences.map(cr => cr.targetRegulation))).sort();
  }, [crossReferences]);

  const filteredCrossReferences = useMemo(() => {
    if (!crossReferences) return [];
    
    return crossReferences.filter(cr => {
      const matchesSearch = searchQuery === "" || 
        cr.sourceRequirement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cr.targetRequirement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cr.sourceArticle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cr.targetArticle.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSource = sourceFilter === "all" || cr.sourceRegulation === sourceFilter;
      const matchesTarget = targetFilter === "all" || cr.targetRegulation === targetFilter;
      const matchesEquivalence = equivalenceFilter === "all" || cr.equivalenceLevel === equivalenceFilter;
      
      return matchesSearch && matchesSource && matchesTarget && matchesEquivalence;
    });
  }, [crossReferences, searchQuery, sourceFilter, targetFilter, equivalenceFilter]);

  const statistics = useMemo(() => {
    if (!crossReferences) return { total: 0, byEquivalence: {}, byRegulation: {} };
    
    const byEquivalence: Record<string, number> = {};
    const byRegulation: Record<string, number> = {};
    
    crossReferences.forEach(cr => {
      byEquivalence[cr.equivalenceLevel] = (byEquivalence[cr.equivalenceLevel] || 0) + 1;
      byRegulation[cr.sourceRegulation] = (byRegulation[cr.sourceRegulation] || 0) + 1;
    });
    
    return {
      total: crossReferences.length,
      byEquivalence,
      byRegulation,
    };
  }, [crossReferences]);

  const matrixData = useMemo(() => {
    if (!crossReferences) return { sourceReqs: [], targetRegs: [], matrix: {} };
    
    const sourceMap = new Map(
      crossReferences.map(cr => [
        `${cr.sourceRegulation}-${cr.sourceArticle}`,
        {
          key: `${cr.sourceRegulation}-${cr.sourceArticle}`,
          regulation: cr.sourceRegulation,
          article: cr.sourceArticle,
          requirement: cr.sourceRequirement,
        }
      ])
    );
    const sourceReqs = Array.from(sourceMap.values());
    
    const targetRegs = uniqueTargetRegulations;
    
    const matrix: Record<string, Record<string, RegulatoryCrossReference>> = {};
    crossReferences.forEach(cr => {
      const sourceKey = `${cr.sourceRegulation}-${cr.sourceArticle}`;
      if (!matrix[sourceKey]) matrix[sourceKey] = {};
      matrix[sourceKey][cr.targetRegulation] = cr;
    });
    
    return { sourceReqs, targetRegs, matrix };
  }, [crossReferences, uniqueTargetRegulations]);

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-regulatory-cross-reference">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Regulatory Cross-Reference Matrix</h1>
          <p className="text-muted-foreground mt-1">
            Map equivalent requirements across privacy regulations
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="stat-total">
          <CardHeader className="pb-2">
            <CardDescription>Total Cross-References</CardDescription>
            <CardTitle className="text-3xl">{statistics.total}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card data-testid="stat-exact">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              Exact Matches
            </CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {statistics.byEquivalence.exact || 0}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card data-testid="stat-substantial">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-blue-600" />
              Substantial Matches
            </CardDescription>
            <CardTitle className="text-3xl text-blue-600">
              {statistics.byEquivalence.substantial || 0}
            </CardTitle>
          </CardHeader>
        </Card>
        
        <Card data-testid="stat-partial-none">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Partial / None
            </CardDescription>
            <CardTitle className="text-3xl text-amber-600">
              {(statistics.byEquivalence.partial || 0) + (statistics.byEquivalence.none || 0)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search requirements..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
            </div>
            
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-source-regulation">
                <SelectValue placeholder="Source Regulation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {uniqueSourceRegulations.map(reg => (
                  <SelectItem key={reg} value={reg}>{reg}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={targetFilter} onValueChange={setTargetFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-target-regulation">
                <SelectValue placeholder="Target Regulation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Targets</SelectItem>
                {uniqueTargetRegulations.map(reg => (
                  <SelectItem key={reg} value={reg}>{reg}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={equivalenceFilter} onValueChange={setEquivalenceFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-equivalence-level">
                <SelectValue placeholder="Equivalence Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="exact">Exact</SelectItem>
                <SelectItem value="substantial">Substantial</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="none">None</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="list" className="w-full">
        <TabsList data-testid="tabs-view">
          <TabsTrigger value="list" data-testid="tab-list-view">
            <List className="h-4 w-4 mr-2" />
            List View
          </TabsTrigger>
          <TabsTrigger value="matrix" data-testid="tab-matrix-view">
            <Grid3X3 className="h-4 w-4 mr-2" />
            Matrix View
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          {filteredCrossReferences.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Scale className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {crossReferences?.length === 0 ? "Loading Cross-References..." : "No Cross-References Found"}
                </h3>
                <p className="text-muted-foreground text-center">
                  {crossReferences?.length === 0 
                    ? "Regulatory cross-reference data will be automatically populated."
                    : "No cross-references match your current filters."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground" data-testid="text-results-count">
                Showing {filteredCrossReferences.length} of {crossReferences?.length || 0} cross-references
              </p>
              {filteredCrossReferences.map(cr => (
                <CrossReferenceCard
                  key={cr.id}
                  crossRef={cr}
                  isExpanded={expandedIds.has(cr.id)}
                  onToggle={() => toggleExpanded(cr.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="matrix" className="mt-6">
          {crossReferences?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Grid3X3 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Loading Matrix Data...</h3>
                <p className="text-muted-foreground text-center">
                  Cross-reference matrix data will be automatically populated.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <Table data-testid="table-matrix">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[250px] sticky left-0 bg-background z-10">
                        Source Requirement
                      </TableHead>
                      {matrixData.targetRegs.map(reg => (
                        <TableHead key={reg} className="text-center min-w-[120px]">
                          {reg}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matrixData.sourceReqs.map(source => (
                      <TableRow key={source.key} data-testid={`row-${source.key}`}>
                        <TableCell className="sticky left-0 bg-background z-10">
                          <div>
                            <Badge variant="outline" className="mb-1">
                              {source.regulation}
                            </Badge>
                            <p className="text-sm font-medium">{source.article}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {source.requirement}
                            </p>
                          </div>
                        </TableCell>
                        {matrixData.targetRegs.map(targetReg => {
                          const mapping = matrixData.matrix[source.key]?.[targetReg];
                          if (!mapping) {
                            return (
                              <TableCell key={targetReg} className="text-center">
                                <span className="text-muted-foreground">-</span>
                              </TableCell>
                            );
                          }
                          return (
                            <TableCell key={targetReg} className="text-center">
                              <EquivalenceBadge level={mapping.equivalenceLevel} />
                              <p className="text-xs text-muted-foreground mt-1">
                                {mapping.targetArticle}
                              </p>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-sm">Legend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <EquivalenceBadge level="exact" />
                  <span className="text-sm text-muted-foreground">Requirements are equivalent</span>
                </div>
                <div className="flex items-center gap-2">
                  <EquivalenceBadge level="substantial" />
                  <span className="text-sm text-muted-foreground">Mostly equivalent with minor differences</span>
                </div>
                <div className="flex items-center gap-2">
                  <EquivalenceBadge level="partial" />
                  <span className="text-sm text-muted-foreground">Some overlap but significant differences</span>
                </div>
                <div className="flex items-center gap-2">
                  <EquivalenceBadge level="none" />
                  <span className="text-sm text-muted-foreground">No equivalent requirement</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {Object.keys(statistics.byRegulation).length > 0 && (
        <Card data-testid="card-coverage-by-regulation">
          <CardHeader>
            <CardTitle className="text-lg">Coverage by Source Regulation</CardTitle>
            <CardDescription>
              Number of cross-references mapped from each regulation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {Object.entries(statistics.byRegulation)
                .sort(([, a], [, b]) => b - a)
                .map(([regulation, count]) => (
                  <Badge 
                    key={regulation} 
                    variant="secondary"
                    className="text-sm py-1 px-3"
                    data-testid={`badge-regulation-${regulation}`}
                  >
                    {regulation}: {count}
                  </Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
