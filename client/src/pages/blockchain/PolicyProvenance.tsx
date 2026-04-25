import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GitBranch,
  Clock,
  FileText,
  History,
  User,
  Calendar,
  CheckCircle,
  ArrowRight,
  Tag,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface PolicyRecord {
  id: string;
  policyName: string;
  currentVersion: string;
  category: string;
  origin: string;
  chainOfCustody: {
    actor: string;
    action: string;
    timestamp: string;
  }[];
  totalVersions: number;
  lastUpdated: string;
  status: "active" | "draft" | "archived" | "under_review";
  frameworks: string[];
}

interface PolicyHistoryEntry {
  id: string;
  policyId: string;
  policyName: string;
  version: string;
  changeType: "created" | "updated" | "approved" | "published" | "archived";
  author: string;
  authorRole: string;
  timestamp: string;
  summary: string;
  changes: string[];
}

interface ProvenanceStats {
  policiesTracked: number;
  totalVersions: number;
  uniqueAuthors: number;
  lastUpdateDate: string;
}

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  draft: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  under_review: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

const changeTypeColors = {
  created: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  updated: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  approved: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  published: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const changeTypeIcons = {
  created: FileText,
  updated: GitBranch,
  approved: CheckCircle,
  published: ArrowRight,
  archived: History,
};

export default function PolicyProvenance() {
  const [activeTab, setActiveTab] = useState("policies");

  const {
    data: policiesData,
    isLoading: isLoadingPolicies,
    isError: isErrorPolicies,
  } = useQuery<{
    policies: PolicyRecord[];
    stats: ProvenanceStats;
  }>({
    queryKey: ["/api/provenance/policies"],
  });

  const {
    data: historyData,
    isLoading: isLoadingHistory,
    isError: isErrorHistory,
  } = useQuery<{
    history: PolicyHistoryEntry[];
  }>({
    queryKey: ["/api/provenance/history"],
  });

  const stats = policiesData?.stats ?? {
    policiesTracked: 0,
    totalVersions: 0,
    uniqueAuthors: 0,
    lastUpdateDate: "",
  };
  const policies = policiesData?.policies ?? [];
  const history = historyData?.history ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-policy-provenance">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-policy-provenance"
        >
          {" "}
          <GitBranch className="h-8 w-8 text-primary" /> Policy Provenance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-policy-provenance">
          Track policy version history, origin
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-policies-tracked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Policies Tracked</p>{" "}
                <p className="text-3xl font-bold">{stats.policiesTracked}</p>{" "}
              </div>{" "}
              <GitBranch className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-versions">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Versions</p>{" "}
                <p className="text-3xl font-bold">{stats.totalVersions}</p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-authors">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Authors</p>{" "}
                <p className="text-3xl font-bold">{stats.uniqueAuthors}</p>{" "}
              </div>{" "}
              <FileText className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-last-update">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Last Update</p>{" "}
                <p className="text-xl font-bold">
                  {" "}
                  {stats.lastUpdateDate
                    ? formatDistanceToNow(new Date(stats.lastUpdateDate), { addSuffix: true })
                    : "N/A"}
                </p>{" "}
              </div>{" "}
              <History className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-provenance">
          {" "}
          <TabsTrigger value="policies" data-testid="tab-policies">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Policies
          </TabsTrigger>{" "}
          <TabsTrigger value="history" data-testid="tab-history">
            {" "}
            <History className="h-4 w-4 mr-2" /> Change History
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="policies" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> Policy Registry
              </CardTitle>{" "}
              <CardDescription>All policies with version history</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingPolicies ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-40" />
                  ))}
                </div>
              ) : policies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FileText className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No policies tracked</p>{" "}
                  <p className="text-xs mt-1">Add policies to track their provenance</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {policies.map((policy) => (
                      <div
                        key={policy.id}
                        className="p-4 rounded-md border"
                        data-testid={`policy-${policy.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <FileText className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{policy.policyName}</p>{" "}
                              <div className="flex items-center gap-2 mt-1">
                                {" "}
                                <Badge variant="outline" className="text-xs">
                                  {" "}
                                  <Tag className="h-3 w-3 mr-1" /> v{policy.currentVersion}
                                </Badge>{" "}
                                <span className="text-xs text-muted-foreground">
                                  {" "}
                                  {policy.totalVersions} version
                                  {policy.totalVersions !== 1 ? "s" : ""}
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge className={statusColors[policy.status]} variant="outline">
                            {" "}
                            {(policy.status || "unknown").replace("_", " ")}
                          </Badge>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {" "}
                          <Badge variant="secondary" className="text-xs">
                            {" "}
                            {policy.category}
                          </Badge>{" "}
                          {policy.frameworks.map((framework, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {" "}
                              {framework}
                            </Badge>
                          ))}
                        </div>{" "}
                        <div className="mb-3">
                          {" "}
                          <p className="text-xs text-muted-foreground mb-2">
                            Chain of Custody
                          </p>{" "}
                          <div className="flex flex-wrap gap-2">
                            {" "}
                            {policy.chainOfCustody.slice(0, 3).map((custody, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded"
                              >
                                {" "}
                                <User className="h-3 w-3" /> <span>{custody.actor}</span>{" "}
                                <span className="text-muted-foreground">
                                  ({custody.action})
                                </span>{" "}
                              </div>
                            ))}
                            {policy.chainOfCustody.length > 3 && (
                              <span className="text-xs text-muted-foreground">
                                {" "}
                                +{policy.chainOfCustody.length - 3} more
                              </span>
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Calendar className="h-3 w-3" /> Updated:{" "}
                            {format(new Date(policy.lastUpdated), "MMM d, yyyy")}
                          </span>{" "}
                          <span className="text-xs">Origin: {policy.origin}</span>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="history" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <History className="h-5 w-5" /> Change History
              </CardTitle>{" "}
              <CardDescription>Timeline of all policy changes and approvals</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingHistory ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <History className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No change history</p>{" "}
                  <p className="text-xs mt-1">Policy changes will appear here</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="relative">
                    {" "}
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />{" "}
                    <div className="space-y-4">
                      {" "}
                      {history.map((entry) => {
                        const ChangeIcon = changeTypeIcons[entry.changeType];
                        return (
                          <div
                            key={entry.id}
                            className="relative pl-10"
                            data-testid={`history-${entry.id}`}
                          >
                            {" "}
                            <div className="absolute left-2 w-5 h-5 rounded-full bg-background border-2 border-border flex items-center justify-center">
                              {" "}
                              <ChangeIcon className="h-3 w-3" />{" "}
                            </div>{" "}
                            <div className="p-4 rounded-md border">
                              {" "}
                              <div className="flex items-start justify-between gap-2 mb-2">
                                {" "}
                                <div>
                                  {" "}
                                  <p className="font-medium">{entry.policyName}</p>{" "}
                                  <p className="text-sm text-muted-foreground">
                                    {entry.summary}
                                  </p>{" "}
                                </div>{" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <Badge variant="outline" className="text-xs">
                                    {" "}
                                    v{entry.version}
                                  </Badge>{" "}
                                  <Badge
                                    className={changeTypeColors[entry.changeType]}
                                    variant="outline"
                                  >
                                    {" "}
                                    {entry.changeType}
                                  </Badge>{" "}
                                </div>{" "}
                              </div>{" "}
                              {entry.changes.length > 0 && (
                                <ul className="list-disc list-inside text-sm text-muted-foreground mb-2">
                                  {" "}
                                  {entry.changes.slice(0, 3).map((change, idx) => (
                                    <li key={idx}>{change}</li>
                                  ))}
                                  {entry.changes.length > 3 && (
                                    <li>...and {entry.changes.length - 3} more changes</li>
                                  )}
                                </ul>
                              )}
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                {" "}
                                <span className="flex items-center gap-1">
                                  {" "}
                                  <User className="h-3 w-3" /> {entry.author} ({entry.authorRole})
                                </span>{" "}
                                <span className="flex items-center gap-1">
                                  {" "}
                                  <Clock className="h-3 w-3" />{" "}
                                  {format(new Date(entry.timestamp), "MMM d, yyyy 'at' h:mm a")}
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>
                        );
                      })}
                    </div>{" "}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
