import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Award,
  Star,
  Users,
  ClipboardCheck,
  Building2,
  Calendar,
  FileText,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

interface AuditorScorecard {
  id: string;
  firmName: string;
  rating: number;
  specialties: string[];
  totalAudits: number;
  avgEngagementDuration: number;
  certifications: string[];
  lastAuditDate: string;
}

interface AuditorEngagement {
  id: string;
  auditorFirmName: string;
  engagementType: string;
  status: "scheduled" | "in_progress" | "completed" | "on_hold";
  startDate: string;
  endDate: string | null;
  findingsCount: number;
  criticalFindings: number;
  scope: string;
}

interface AuditorStats {
  auditorsTracked: number;
  avgRating: number;
  activeEngagements: number;
  totalAudits: number;
}

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  on_hold: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const ratingColors = {
  high: "text-green-600 dark:text-green-400",
  medium: "text-yellow-600 dark:text-yellow-400",
  low: "text-red-600 dark:text-red-400",
};

function getRatingColor(rating: number) {
  if (rating >= 4) return ratingColors.high;
  if (rating >= 3) return ratingColors.medium;
  return ratingColors.low;
}

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
    />
  ));
}

function AuditorScorecardInner() {
  const [activeTab, setActiveTab] = useState("scorecards");

  const {
    data: scorecardsData,
    isLoading: isLoadingScorecards,
    isError: isErrorScorecards,
  } = useQuery<{
    scorecards: AuditorScorecard[];
    stats: AuditorStats;
  }>({
    queryKey: ["/api/auditors/scorecards"],
  });

  const {
    data: engagementsData,
    isLoading: isLoadingEngagements,
    isError: isErrorEngagements,
  } = useQuery<{
    engagements: AuditorEngagement[];
  }>({
    queryKey: ["/api/auditors/engagements"],
  });

  const stats = scorecardsData?.stats ?? {
    auditorsTracked: 0,
    avgRating: 0,
    activeEngagements: 0,
    totalAudits: 0,
  };
  const scorecards = scorecardsData?.scorecards ?? [];
  const engagements = engagementsData?.engagements ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-auditors-tracked">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Auditors Tracked</p>{" "}
                <p className="text-3xl font-bold">{stats.auditorsTracked}</p>{" "}
              </div>{" "}
              <Award className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-rating">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Rating</p>{" "}
                <p className={`text-3xl font-bold ${getRatingColor(stats.avgRating)}`}>
                  {" "}
                  {stats.avgRating.toFixed(1)}
                </p>{" "}
              </div>{" "}
              <Star className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-active-engagements">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Active Engagements</p>{" "}
                <p className="text-3xl font-bold">{stats.activeEngagements}</p>{" "}
              </div>{" "}
              <Users className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-audits">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Audits</p>{" "}
                <p className="text-3xl font-bold">{stats.totalAudits}</p>{" "}
              </div>{" "}
              <ClipboardCheck className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-auditor">
          {" "}
          <TabsTrigger value="scorecards" data-testid="tab-scorecards">
            {" "}
            <Award className="h-4 w-4 mr-2" /> Scorecards
          </TabsTrigger>{" "}
          <TabsTrigger value="engagements" data-testid="tab-engagements">
            {" "}
            <ClipboardCheck className="h-4 w-4 mr-2" /> Engagements
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="scorecards" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5" /> Auditor Firms
              </CardTitle>{" "}
              <CardDescription>
                Performance ratings and specializations of tracked
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingScorecards ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : scorecards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Award className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No auditors tracked</p>{" "}
                  <p className="text-xs mt-1">Add auditor firms to track their performance</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {scorecards.map((scorecard) => (
                      <div
                        key={scorecard.id}
                        className="p-4 rounded-md border"
                        data-testid={`scorecard-${scorecard.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Building2 className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{scorecard.firmName}</p>{" "}
                              <div className="flex items-center gap-1 mt-1">
                                {" "}
                                {renderStars(scorecard.rating)}
                                <span className="text-sm text-muted-foreground ml-2">
                                  {" "}
                                  ({scorecard.rating.toFixed(1)})
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge variant="outline">{scorecard.totalAudits} audits</Badge>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {" "}
                          {scorecard.specialties.map((specialty, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {" "}
                              {specialty}
                            </Badge>
                          ))}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Calendar className="h-3 w-3" /> Last audit:{" "}
                            {format(new Date(scorecard.lastAuditDate), "MMM d, yyyy")}
                          </span>{" "}
                          <span>Avg duration: {scorecard.avgEngagementDuration} days</span>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {" "}
                          {scorecard.certifications.map((cert, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {" "}
                              {cert}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="engagements" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ClipboardCheck className="h-5 w-5" /> Audit Engagements
              </CardTitle>{" "}
              <CardDescription>Current and past audit engagements with</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingEngagements ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : engagements.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <ClipboardCheck className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No engagements found</p>{" "}
                  <p className="text-xs mt-1">Schedule an audit engagement to get started</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {engagements.map((engagement) => (
                      <div
                        key={engagement.id}
                        className="p-4 rounded-md border"
                        data-testid={`engagement-${engagement.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div>
                            {" "}
                            <p className="font-medium">{engagement.auditorFirmName}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {engagement.engagementType}
                            </p>{" "}
                          </div>{" "}
                          <Badge className={statusColors[engagement.status]} variant="outline">
                            {" "}
                            {(engagement.status || "unknown").replace("_", " ")}
                          </Badge>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3">{engagement.scope}</p>{" "}
                        <div className="flex items-center gap-4 text-sm">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Calendar className="h-3 w-3" />{" "}
                            {format(new Date(engagement.startDate), "MMM d, yyyy")}
                            {engagement.endDate &&
                              ` - ${format(new Date(engagement.endDate), "MMM d, yyyy")}`}
                          </span>{" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <FileText className="h-3 w-3" /> {engagement.findingsCount} findings
                          </span>{" "}
                          {engagement.criticalFindings > 0 && (
                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                              {" "}
                              <AlertCircle className="h-3 w-3" /> {engagement.criticalFindings}{" "}
                              critical
                            </span>
                          )}
                        </div>{" "}
                      </div>
                    ))}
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

export function AuditorScorecardContent() {
  return <AuditorScorecardInner />;
}

export default function AuditorScorecard() {
  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-auditor-scorecard">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-auditor-scorecard"
        >
          {" "}
          <Award className="h-8 w-8 text-primary" /> Auditor Performance Scorecards
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-auditor-scorecard">
          Track and evaluate auditor performance across your
        </p>{" "}
      </div>{" "}
      <AuditorScorecardInner />{" "}
    </div>
  );
}
