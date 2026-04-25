import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Scale,
  Shield,
  FileText,
  Building2,
  Globe,
  Gavel,
  BookOpen,
  AlertTriangle,
  Link2,
  ChevronRight,
} from "lucide-react";
import type { RegulatoryHierarchy } from "@shared/schema";

type HierarchyLevel =
  | "constitutional"
  | "international"
  | "supranational"
  | "national"
  | "sectoral"
  | "regulatory_guidance"
  | "organizational";

const levelConfig: Record<
  HierarchyLevel,
  { label: string; color: string; icon: typeof Scale; order: number }
> = {
  constitutional: {
    label: "Constitutional",
    color: "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200",
    icon: Scale,
    order: 0,
  },
  international: {
    label: "International",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    icon: Globe,
    order: 1,
  },
  supranational: {
    label: "Supranational",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    icon: Shield,
    order: 2,
  },
  national: {
    label: "National",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    icon: Building2,
    order: 3,
  },
  sectoral: {
    label: "Sectoral",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    icon: FileText,
    order: 4,
  },
  regulatory_guidance: {
    label: "Regulatory Guidance",
    color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
    icon: BookOpen,
    order: 5,
  },
  organizational: {
    label: "Organizational",
    color: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
    icon: Building2,
    order: 6,
  },
};

function HierarchyLevelBadge({ level }: { level: HierarchyLevel }) {
  const config = levelConfig[level] || levelConfig.organizational;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} gap-1`} data-testid={`badge-level-${level}`}>
      {" "}
      <Icon className="h-3 w-3" /> {config.label}
    </Badge>
  );
}

function RegulationCard({
  regulation,
  allRegulations,
  depth = 0,
}: {
  regulation: RegulatoryHierarchy;
  allRegulations: RegulatoryHierarchy[];
  depth?: number;
}) {
  const parentRegulation = regulation.parentRegulationId
    ? allRegulations.find((r) => r.id === regulation.parentRegulationId)
    : null;

  const keyArticles = regulation.keyArticles as
    | { article: string; title: string; summary: string; requirements: string[] }[]
    | null;

  return (
    <div
      className="relative"
      style={{ marginLeft: `${depth * 24}px` }}
      data-testid={`card-regulation-${regulation.id}`}
    >
      {" "}
      {depth > 0 && <div className="absolute left-[-12px] top-0 bottom-0 w-px bg-border" />}
      {depth > 0 && <div className="absolute left-[-12px] top-6 w-3 h-px bg-border" />}
      <Card className="mb-4">
        {" "}
        <CardHeader className="pb-3">
          {" "}
          <div className="flex flex-wrap items-start justify-between gap-3">
            {" "}
            <div className="space-y-1">
              {" "}
              <CardTitle
                className="text-lg flex items-center gap-2 flex-wrap"
                data-testid={`text-regulation-name-${regulation.id}`}
              >
                {" "}
                {regulation.regulationName}
                <Badge
                  variant="outline"
                  className="text-xs font-mono"
                  data-testid={`badge-code-${regulation.id}`}
                >
                  {" "}
                  {regulation.regulationCode}
                </Badge>{" "}
              </CardTitle>{" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <HierarchyLevelBadge level={regulation.hierarchyLevel as HierarchyLevel} />{" "}
                <Badge
                  variant="secondary"
                  className="gap-1"
                  data-testid={`badge-jurisdiction-${regulation.id}`}
                >
                  {" "}
                  <Globe className="h-3 w-3" /> {regulation.jurisdiction}
                </Badge>{" "}
              </div>{" "}
            </div>{" "}
            {regulation.isActive ? (
              <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                {" "}
                Active
              </Badge>
            ) : (
              <Badge variant="secondary">Inactive</Badge>
            )}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          {regulation.constitutionalBasis && (
            <div className="space-y-1">
              {" "}
              <p className="text-sm font-medium flex items-center gap-2">
                {" "}
                <Scale className="h-4 w-4 text-muted-foreground" /> Constitutional Basis
              </p>{" "}
              <p
                className="text-sm text-muted-foreground"
                data-testid={`text-constitutional-basis-${regulation.id}`}
              >
                {" "}
                {regulation.constitutionalBasis}
              </p>{" "}
            </div>
          )}
          {regulation.derivedFrom && (
            <div className="space-y-1">
              {" "}
              <p className="text-sm font-medium flex items-center gap-2">
                {" "}
                <Link2 className="h-4 w-4 text-muted-foreground" /> Derived From
              </p>{" "}
              <p
                className="text-sm text-muted-foreground"
                data-testid={`text-derived-from-${regulation.id}`}
              >
                {" "}
                {regulation.derivedFrom}
              </p>{" "}
            </div>
          )}
          {parentRegulation && (
            <div className="space-y-1">
              {" "}
              <p className="text-sm font-medium flex items-center gap-2">
                {" "}
                <ChevronRight className="h-4 w-4 text-muted-foreground" /> Parent Regulation
              </p>{" "}
              <p
                className="text-sm text-muted-foreground"
                data-testid={`text-parent-regulation-${regulation.id}`}
              >
                {" "}
                {parentRegulation.regulationName} ({parentRegulation.regulationCode})
              </p>{" "}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {" "}
            {regulation.enforcementBody && (
              <div className="space-y-1">
                {" "}
                <p className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <Gavel className="h-4 w-4 text-muted-foreground" /> Enforcement Body
                </p>{" "}
                <p
                  className="text-sm text-muted-foreground"
                  data-testid={`text-enforcement-body-${regulation.id}`}
                >
                  {" "}
                  {regulation.enforcementBody}
                </p>{" "}
              </div>
            )}
            {regulation.maxPenalty && (
              <div className="space-y-1">
                {" "}
                <p className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" /> Max Penalty
                </p>{" "}
                <p
                  className="text-sm text-muted-foreground"
                  data-testid={`text-max-penalty-${regulation.id}`}
                >
                  {" "}
                  {regulation.maxPenalty}
                </p>{" "}
              </div>
            )}
          </div>{" "}
          {regulation.effectiveDate && (
            <div className="space-y-1">
              {" "}
              <p className="text-sm font-medium">Effective Date</p>{" "}
              <p
                className="text-sm text-muted-foreground"
                data-testid={`text-effective-date-${regulation.id}`}
              >
                {" "}
                {new Date(regulation.effectiveDate).toLocaleDateString()}
              </p>{" "}
            </div>
          )}
          {keyArticles && keyArticles.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              {" "}
              <AccordionItem value="key-articles" className="border-none">
                {" "}
                <AccordionTrigger
                  className="text-sm font-medium py-2"
                  data-testid={`button-expand-articles-${regulation.id}`}
                >
                  {" "}
                  <span className="flex items-center gap-2">
                    {" "}
                    <FileText className="h-4 w-4 text-muted-foreground" /> Key Articles (
                    {keyArticles.length})
                  </span>{" "}
                </AccordionTrigger>{" "}
                <AccordionContent>
                  {" "}
                  <div className="space-y-3 pt-2">
                    {" "}
                    {keyArticles.map((article, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-md bg-muted/50 space-y-2"
                        data-testid={`article-${regulation.id}-${index}`}
                      >
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            {" "}
                            {article.article}
                          </Badge>{" "}
                          <span className="text-sm font-medium">{article.title}</span>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground">{article.summary}</p>{" "}
                        {article.requirements && article.requirements.length > 0 && (
                          <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            {" "}
                            {article.requirements.map((req, reqIndex) => (
                              <li key={reqIndex}>{req}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>{" "}
            </Accordion>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function HierarchyLevelSection({
  level,
  regulations,
  allRegulations,
}: {
  level: HierarchyLevel;
  regulations: RegulatoryHierarchy[];
  allRegulations: RegulatoryHierarchy[];
}) {
  const config = levelConfig[level];
  const Icon = config.icon;

  if (regulations.length === 0) return null;

  return (
    <div className="space-y-4" data-testid={`section-level-${level}`}>
      {" "}
      <div className="flex items-center gap-3 pb-2 border-b">
        {" "}
        <div className={`p-2 rounded-lg ${config.color}`}>
          {" "}
          <Icon className="h-5 w-5" />{" "}
        </div>{" "}
        <div>
          {" "}
          <h2 className="text-lg font-semibold">{config.label}</h2>{" "}
          <p className="text-sm text-muted-foreground">
            {" "}
            {regulations.length} regulation{regulations.length !== 1 ? "s" : ""}
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="pl-4 border-l-2 border-muted space-y-0">
        {" "}
        {regulations.map((regulation) => (
          <RegulationCard
            key={regulation.id}
            regulation={regulation}
            allRegulations={allRegulations}
          />
        ))}
      </div>{" "}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8">
      {" "}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="space-y-4">
          {" "}
          <div className="flex items-center gap-3 pb-2 border-b">
            {" "}
            <Skeleton className="h-10 w-10 rounded-lg" />{" "}
            <div className="space-y-2">
              {" "}
              <Skeleton className="h-5 w-32" /> <Skeleton className="h-4 w-20" />{" "}
            </div>{" "}
          </div>{" "}
          <div className="pl-4 border-l-2 border-muted space-y-4">
            {" "}
            {[0, 1].map((j) => (
              <Card key={j}>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <div className="flex items-start justify-between gap-3">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Skeleton className="h-5 w-48" />{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Skeleton className="h-5 w-24" /> <Skeleton className="h-5 w-16" />{" "}
                      </div>{" "}
                    </div>{" "}
                    <Skeleton className="h-5 w-16" />{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Skeleton className="h-4 w-32" /> <Skeleton className="h-4 w-full" />{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Skeleton className="h-4 w-28" /> <Skeleton className="h-4 w-20" />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Skeleton className="h-4 w-28" /> <Skeleton className="h-4 w-20" />{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </div>
      ))}
    </div>
  );
}

export default function LegalHierarchy() {
  const {
    data: regulations = [],
    isLoading,
    isError,
  } = useQuery<RegulatoryHierarchy[]>({
    queryKey: ["/api/enterprise/regulatory-hierarchy"],
  });

  const groupedByLevel = Object.keys(levelConfig).reduce(
    (acc, level) => {
      acc[level as HierarchyLevel] = regulations.filter((r) => r.hierarchyLevel === level);
      return acc;
    },
    {} as Record<HierarchyLevel, RegulatoryHierarchy[]>,
  );

  const sortedLevels = (Object.keys(levelConfig) as HierarchyLevel[]).sort(
    (a, b) => levelConfig[a].order - levelConfig[b].order,
  );

  return (
    <div className="flex-1 overflow-auto space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            {" "}
            <Scale className="h-6 w-6" /> Legal Hierarchy
          </h1>{" "}
          <p className="text-muted-foreground">
            Constitutional foundations linking ECHR/EU Charter to
          </p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {" "}
        {sortedLevels.map((level) => {
          const config = levelConfig[level];
          const count = groupedByLevel[level]?.length || 0;
          const Icon = config.icon;

          return (
            <Card key={level} className="p-3" data-testid={`stat-card-${level}`}>
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <div className={`p-1.5 rounded-md ${config.color}`}>
                  {" "}
                  <Icon className="h-4 w-4" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-xs text-muted-foreground">{config.label}</p>{" "}
                  <p className="text-lg font-bold">{isLoading ? "-" : count}</p>{" "}
                </div>{" "}
              </div>{" "}
            </Card>
          );
        })}
      </div>{" "}
      {isLoading ? (
        <LoadingSkeleton />
      ) : regulations.length === 0 ? (
        <Card className="p-8 text-center">
          {" "}
          <div className="flex flex-col items-center gap-4">
            {" "}
            <Scale className="h-12 w-12 text-muted-foreground" />{" "}
            <div>
              {" "}
              <h3 className="text-lg font-semibold">Loading Legal Hierarchy...</h3>{" "}
              <p className="text-muted-foreground">
                Legal hierarchy data will be automatically
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </Card>
      ) : (
        <div className="space-y-8">
          {" "}
          {sortedLevels.map((level) => (
            <HierarchyLevelSection
              key={level}
              level={level}
              regulations={groupedByLevel[level] || []}
              allRegulations={regulations}
            />
          ))}
        </div>
      )}
    </div>
  );
}
