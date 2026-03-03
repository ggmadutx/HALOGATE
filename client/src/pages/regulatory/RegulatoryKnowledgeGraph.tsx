import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Network,
  Globe,
  Link2,
  Brain,
  FileText,
  Building2,
  Scale,
  ArrowRight,
} from "lucide-react";

interface RegulatoryEntity {
  id: string;
  type: "regulation" | "regulator" | "requirement" | "framework";
  name: string;
  jurisdiction: string;
  status: "active" | "proposed" | "superseded";
  effectiveDate: string;
  description: string;
  relatedCount: number;
}

interface EntityRelationship {
  id: string;
  sourceId: string;
  sourceName: string;
  sourceType: string;
  targetId: string;
  targetName: string;
  targetType: string;
  relationshipType: "implements" | "supersedes" | "references" | "requires" | "enforces";
  strength: "strong" | "moderate" | "weak";
}

interface KnowledgeStats {
  entitiesTracked: number;
  relationshipsMapped: number;
  activeRegulations: number;
  coverageScore: number;
}

const entityTypeColors = {
  regulation: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  regulator: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  requirement: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  framework: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  proposed: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  superseded: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const relationshipColors = {
  implements: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  supersedes: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  references: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  requires: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  enforces: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

const entityTypeIcons = {
  regulation: FileText,
  regulator: Building2,
  requirement: Scale,
  framework: Network,
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, '_')
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export default function RegulatoryKnowledgeGraph() {
  const [activeTab, setActiveTab] = useState("entities");

  const { data: entitiesData, isLoading: isLoadingEntities } = useQuery<{
    entities: RegulatoryEntity[];
    stats: KnowledgeStats;
  }>({
    queryKey: ["/api/knowledge/entities"],
  });

  const { data: relationshipsData, isLoading: isLoadingRelationships } = useQuery<{
    relationships: EntityRelationship[];
  }>({
    queryKey: ["/api/knowledge/relationships"],
  });

  const stats = entitiesData?.stats ?? {
    entitiesTracked: 0,
    relationshipsMapped: 0,
    activeRegulations: 0,
    coverageScore: 0,
  };
  const entities = entitiesData?.entities ?? [];
  const relationships = relationshipsData?.relationships ?? [];

  return (
    <div className="space-y-6">
      <div data-testid="header-knowledge-graph">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-knowledge-graph">
          <Brain className="h-8 w-8 text-primary" />
          Regulatory Knowledge Graph
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-knowledge-graph">
          Visual mapping of regulatory entities and their relationships
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-entities-tracked">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Entities Tracked</p>
                <p className="text-3xl font-bold">{stats.entitiesTracked}</p>
              </div>
              <Network className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-relationships-mapped">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Relationships Mapped</p>
                <p className="text-3xl font-bold">{stats.relationshipsMapped}</p>
              </div>
              <Link2 className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-active-regulations">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Regulations</p>
                <p className="text-3xl font-bold">{stats.activeRegulations}</p>
              </div>
              <Globe className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-coverage-score">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Coverage Score</p>
                <p className="text-3xl font-bold">{stats.coverageScore}%</p>
              </div>
              <Brain className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-knowledge-graph">
          <TabsTrigger value="entities" data-testid="tab-entities">
            <Network className="h-4 w-4 mr-2" />
            Entities
          </TabsTrigger>
          <TabsTrigger value="relationships" data-testid="tab-relationships">
            <Link2 className="h-4 w-4 mr-2" />
            Relationships
          </TabsTrigger>
        </TabsList>

        <TabsContent value="entities" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Regulatory Entities
              </CardTitle>
              <CardDescription>
                Regulations, regulators, and requirements tracked in the knowledge graph
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingEntities ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : entities.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Network className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No entities tracked</p>
                  <p className="text-xs mt-1">Add regulatory entities to build your knowledge graph</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {entities.map((entity) => {
                      const TypeIcon = entityTypeIcons[entity.type];
                      return (
                        <div
                          key={entity.id}
                          className="p-4 rounded-md border"
                          data-testid={`entity-${entity.id}`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-md bg-muted">
                                <TypeIcon className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-medium">{entity.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {entity.jurisdiction}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={entityTypeColors[entity.type]} variant="outline">
                                {entity.type}
                              </Badge>
                              <Badge className={statusColors[entity.status]} variant="outline">
                                {formatStatus(entity.status)}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {entity.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Effective: {entity.effectiveDate}</span>
                            <span className="flex items-center gap-1">
                              <Link2 className="h-3 w-3" />
                              {entity.relatedCount} related entities
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="relationships" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5" />
                Entity Relationships
              </CardTitle>
              <CardDescription>
                Connections between regulatory entities in the knowledge graph
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingRelationships ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : relationships.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Link2 className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No relationships mapped</p>
                  <p className="text-xs mt-1">Relationships will appear as entities are connected</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {relationships.map((rel) => (
                      <div
                        key={rel.id}
                        className="p-4 rounded-md border"
                        data-testid={`relationship-${rel.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {rel.sourceType}
                              </Badge>
                              <span className="font-medium text-sm">{rel.sourceName}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                            <Badge className={relationshipColors[rel.relationshipType]} variant="outline">
                              {rel.relationshipType}
                            </Badge>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className="font-medium text-sm">{rel.targetName}</span>
                              <Badge variant="outline" className="text-xs">
                                {rel.targetType}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground text-center">
                          Strength: {rel.strength}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
