import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Shield,
  AlertTriangle,
  CheckCircle,
  Flag,
  Trophy,
  Network,
  Globe,
  Activity,
  TrendingUp,
  Star,
  Award,
  Eye,
} from "lucide-react";
import { format } from "date-fns";

interface ConsortiumMembership {
  tier: "observer" | "member" | "contributor" | "founding";
  contributionScore: number;
  threatsShared: number;
  threatsVerified: number;
  joinedAt: string;
  rank: number;
}

interface ThreatIntelligence {
  id: string;
  threatType: "wallet" | "contract" | "domain" | "ip" | "entity";
  identifier: string;
  chain: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  reportedBy: string;
  verificationCount: number;
  flagCount: number;
  status: "active" | "verified" | "disputed";
  createdAt: string;
}

interface LeaderboardEntry {
  rank: number;
  organizationName: string;
  tier: string;
  contributionScore: number;
  threatsShared: number;
}

interface ConsortiumStats {
  consortiumMembers: number;
  sharedThreats: number;
  verifiedThreats: number;
}

const tierColors = {
  observer: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  member: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  contributor: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  founding: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

const severityColors = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const threatTypeIcons = {
  wallet: Shield,
  contract: Activity,
  domain: Globe,
  ip: Network,
  entity: Users,
};

export default function VASPConsortium() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("threats");

  const {
    data: membershipData,
    isLoading: isLoadingMembership,
    isError: isErrorMembership,
  } = useQuery<{
    membership: ConsortiumMembership;
    stats: ConsortiumStats;
    leaderboard: LeaderboardEntry[];
  }>({
    queryKey: ["/api/consortium/membership"],
  });

  const {
    data: threatsData,
    isLoading: isLoadingThreats,
    isError: isErrorThreats,
  } = useQuery<{
    threats: ThreatIntelligence[];
  }>({
    queryKey: ["/api/consortium/threats"],
  });

  const verifyThreatMutation = useMutation({
    mutationFn: async (threatId: string) => {
      const res = await apiRequest("POST", `/api/consortium/threats/${threatId}/verify`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consortium/threats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/consortium/membership"] });
      toast({ title: "Threat verified successfully" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to verify threat",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const flagThreatMutation = useMutation({
    mutationFn: async (threatId: string) => {
      const res = await apiRequest("POST", `/api/consortium/threats/${threatId}/flag`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consortium/threats"] });
      toast({ title: "Threat flagged for review" });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to flag threat",
        description: error?.message,
        variant: "destructive",
      });
    },
  });

  const membership = membershipData?.membership;
  const stats = membershipData?.stats ?? {
    consortiumMembers: 0,
    sharedThreats: 0,
    verifiedThreats: 0,
  };
  const leaderboard = membershipData?.leaderboard ?? [];
  const threats = threatsData?.threats ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-consortium">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-consortium"
        >
          {" "}
          <Network className="h-8 w-8 text-primary" /> VASP Compliance Consortium
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-consortium">
          Shared threat intelligence network
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card data-testid="stat-members">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Consortium Members</p>{" "}
                <p className="text-3xl font-bold">{stats.consortiumMembers}</p>{" "}
              </div>{" "}
              <Users className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-shared-threats">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Shared Threats</p>{" "}
                <p className="text-3xl font-bold">{stats.sharedThreats.toLocaleString()}</p>{" "}
              </div>{" "}
              <AlertTriangle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-verified-threats">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Verified Threats</p>{" "}
                <p className="text-3xl font-bold">{stats.verifiedThreats.toLocaleString()}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {membership && (
        <Card data-testid="card-membership">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Award className="h-5 w-5" /> Your Membership
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {" "}
              <div className="space-y-2">
                {" "}
                <p className="text-sm text-muted-foreground">Membership Tier</p>{" "}
                <Badge className={tierColors[membership.tier]} variant="outline">
                  {" "}
                  <Star className="h-3 w-3 mr-1" />{" "}
                  {membership.tier.charAt(0).toUpperCase() + membership.tier.slice(1)}
                </Badge>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-sm text-muted-foreground">Contribution Score</p>{" "}
                <p className="text-2xl font-bold">{membership.contributionScore}</p>{" "}
                <Progress
                  value={Math.min(membership.contributionScore, 100)}
                  className="h-2"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-sm text-muted-foreground">Threats Shared</p>{" "}
                <p className="text-2xl font-bold">{membership.threatsShared}</p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-sm text-muted-foreground">Consortium Rank</p>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Trophy className="h-5 w-5 text-amber-500" />{" "}
                  <p className="text-2xl font-bold">#{membership.rank}</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-consortium">
          {" "}
          <TabsTrigger value="threats" data-testid="tab-threats">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Threat Feed
          </TabsTrigger>{" "}
          <TabsTrigger value="leaderboard" data-testid="tab-leaderboard">
            {" "}
            <Trophy className="h-4 w-4 mr-2" /> Leaderboard
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="threats" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Shared Threat Intelligence
              </CardTitle>{" "}
              <CardDescription>Real-time threat data from consortium members</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingThreats ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : threats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No threats in the feed</p>{" "}
                  <p className="text-xs mt-1">
                    The consortium is actively monitoring for threats
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {threats.map((threat) => {
                      const TypeIcon = threatTypeIcons[threat.threatType];
                      return (
                        <div
                          key={threat.id}
                          className="p-4 rounded-md border"
                          data-testid={`threat-${threat.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="p-2 rounded-md bg-muted">
                                {" "}
                                <TypeIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium font-mono text-sm">
                                  {threat.identifier}
                                </p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  {threat.threatType} on {threat.chain}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <Badge className={severityColors[threat.severity]} variant="outline">
                              {" "}
                              {threat.severity}
                            </Badge>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground mb-3">
                            {" "}
                            {threat.description}
                          </p>{" "}
                          <div className="flex items-center gap-4 mb-3 text-sm">
                            {" "}
                            <span className="text-muted-foreground">
                              {" "}
                              Reported by: {threat.reportedBy}
                            </span>{" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <CheckCircle className="h-3 w-3 text-green-500" />{" "}
                              {threat.verificationCount} verifications
                            </span>{" "}
                            <span className="flex items-center gap-1">
                              {" "}
                              <Flag className="h-3 w-3 text-orange-500" /> {threat.flagCount} flags
                            </span>{" "}
                          </div>{" "}
                          <div className="flex items-center justify-between">
                            {" "}
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              {format(new Date(threat.createdAt), "MMM d, yyyy h:mm a")}
                            </span>{" "}
                            <div className="flex gap-2">
                              {" "}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => verifyThreatMutation.mutate(threat.id)}
                                disabled={verifyThreatMutation.isPending}
                                data-testid={`button-verify-${threat.id}`}
                              >
                                {" "}
                                <CheckCircle className="h-3 w-3 mr-1" /> Verify
                              </Button>{" "}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => flagThreatMutation.mutate(threat.id)}
                                disabled={flagThreatMutation.isPending}
                                data-testid={`button-flag-${threat.id}`}
                              >
                                {" "}
                                <Flag className="h-3 w-3 mr-1" /> Flag
                              </Button>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="leaderboard" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Trophy className="h-5 w-5" /> Consortium Leaderboard
              </CardTitle>{" "}
              <CardDescription>
                Top contributing members by threat intelligence
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingMembership ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Trophy className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No leaderboard data</p>{" "}
                </div>
              ) : (
                <div className="space-y-2">
                  {" "}
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.rank}
                      className={`flex items-center justify-between p-4 rounded-md border ${
                        entry.rank <= 3 ? "bg-muted/50" : ""
                      }`}
                      data-testid={`leaderboard-${entry.rank}`}
                    >
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            entry.rank === 1
                              ? "bg-amber-500 text-white"
                              : entry.rank === 2
                                ? "bg-gray-400 text-white"
                                : entry.rank === 3
                                  ? "bg-amber-700 text-white"
                                  : "bg-muted"
                          }`}
                        >
                          {" "}
                          {entry.rank}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="font-medium">{entry.organizationName}</p>{" "}
                          <Badge
                            className={tierColors[entry.tier as keyof typeof tierColors]}
                            variant="outline"
                          >
                            {" "}
                            {entry.tier}
                          </Badge>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-6">
                        {" "}
                        <div className="text-right">
                          {" "}
                          <p className="text-sm text-muted-foreground">Score</p>{" "}
                          <p className="font-bold">{entry.contributionScore}</p>{" "}
                        </div>{" "}
                        <div className="text-right">
                          {" "}
                          <p className="text-sm text-muted-foreground">Threats</p>{" "}
                          <p className="font-bold">{entry.threatsShared}</p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
