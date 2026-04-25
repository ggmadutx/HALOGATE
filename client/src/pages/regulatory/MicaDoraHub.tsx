import { useState } from "react";
import { useTabUrl } from "@/hooks/use-tab-url";
import { useLocation } from "wouter";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format, formatDistanceToNow } from "date-fns";
import {
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle,
  Shield,
  Activity,
  FileText,
  Timer,
  Users,
  Calendar,
  TestTube,
  Target,
  Globe,
  Building,
  Play,
  Phone,
  BookOpen,
  Gauge,
  AlertCircle,
  ArrowRight,
  Zap,
  TrendingUp,
  MapPin,
  BrainCircuit,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";

interface DashboardStats {
  totalIncidents: number;
  activeIncidents: number;
  byPhase: Record<string, number>;
  pendingNcaNotifications: number;
  slaBreaches: number;
}

interface SLADashboard {
  compliant: number;
  at_risk: number;
  breached: number;
  incidents: SLADashboardItem[];
}

interface SLADashboardItem {
  id: string;
  incidentNumber: string;
  title: string;
  slaStatus: "compliant" | "at_risk" | "breached";
  ncaDeadline: string;
  hoursRemaining: number;
  minutesRemaining: number;
}

interface MockDrill {
  id: number;
  name: string;
  scenarioType: string;
  status: "pending" | "in_progress" | "completed";
  startedAt: string;
  completedAt?: string;
  participantCount: number;
  findings?: string;
}

interface LiaisonEngagement {
  id: number;
  incidentId: string;
  regulatorName: string;
  liaisonType: string;
  scheduledAt?: string;
  completedAt?: string;
  status: string;
  notes?: string;
}

interface ReadinessPath {
  id: string;
  name: string;
  description: string;
  progress: number;
  totalSteps: number;
  completedSteps: number;
  status: "not_started" | "in_progress" | "completed";
}

interface Incident {
  id: string;
  incidentNumber: string;
  title: string;
  doraClassification: "major" | "significant" | "minor" | "near_miss";
  micaType: string;
  currentPhase: string;
  priority: "critical" | "high" | "medium" | "low";
  detectedAt: string;
  ncaNotificationDue: string | null;
  isMockDrill: boolean;
}

const CLASSIFICATION_COLORS: Record<string, { bg: string; text: string }> = {
  major: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  significant: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  minor: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  near_miss: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const PHASE_COLORS: Record<string, { bg: string; text: string }> = {
  detection: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  triage: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  containment: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  investigation: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  remediation: {
    bg: "bg-cyan-500/10 dark:bg-cyan-500/20",
    text: "text-cyan-700 dark:text-cyan-400",
  },
  recovery: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  closed: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  critical: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  high: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  medium: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  low: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
};

function ClassificationBadge({ classification }: { classification: string }) {
  const colors = CLASSIFICATION_COLORS[classification] || CLASSIFICATION_COLORS.minor;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`}>
      {" "}
      {classification.replace("_", " ")}
    </Badge>
  );
}

function PhaseBadge({ phase }: { phase: string }) {
  const colors = PHASE_COLORS[phase] || PHASE_COLORS.detection;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`}>
      {" "}
      {phase}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`}>
      {" "}
      {priority}
    </Badge>
  );
}

function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: { value: number; isPositive: boolean };
  variant?: "default" | "warning" | "danger" | "success";
}) {
  const variantClasses = {
    default: "border-border",
    warning: "border-yellow-500/50 bg-yellow-500/5",
    danger: "border-red-500/50 bg-red-500/5",
    success: "border-green-500/50 bg-green-500/5",
  };

  return (
    <Card
      className={variantClasses[variant]}
      data-testid={`kpi-card-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div
              className={`p-2 rounded-lg ${
                variant === "danger"
                  ? "bg-red-500/10"
                  : variant === "warning"
                    ? "bg-yellow-500/10"
                    : variant === "success"
                      ? "bg-green-500/10"
                      : "bg-primary/10"
              }`}
            >
              {" "}
              <Icon
                className={`h-5 w-5 ${
                  variant === "danger"
                    ? "text-red-600 dark:text-red-400"
                    : variant === "warning"
                      ? "text-yellow-600 dark:text-yellow-400"
                      : variant === "success"
                        ? "text-green-600 dark:text-green-400"
                        : "text-primary"
                }`}
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <p className="text-sm text-muted-foreground">{title}</p>{" "}
              <p className="text-2xl font-bold">{value}</p>{" "}
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>{" "}
          </div>{" "}
          {trend && (
            <div
              className={`flex items-center gap-1 text-sm ${trend.isPositive ? "text-green-600" : "text-red-600"}`}
            >
              {" "}
              <TrendingUp className={`h-4 w-4 ${!trend.isPositive && "rotate-180"}`} />{" "}
              {trend.value}%
            </div>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function IncidentsTab() {
  const {
    data: incidents,
    isLoading,
    isError,
  } = useQuery<Incident[]>({
    queryKey: ["/api/mica-dora/incidents"],
  });

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  const activeIncidents = incidents?.filter((i) => i.currentPhase !== "closed") || [];

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Active Incidents</h3>{" "}
          <p className="text-sm text-muted-foreground">
            {activeIncidents.length} incidents requiring attention
          </p>{" "}
        </div>{" "}
        <Button data-testid="button-view-all-incidents" asChild>
          <Link href="/mica-dora-incidents">
            {" "}
            View All Incidents
            <ArrowRight className="h-4 w-4 ml-2" />{" "}
          </Link>
        </Button>{" "}
      </div>{" "}
      <ScrollArea className="h-[400px]">
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Incident</TableHead> <TableHead>Classification</TableHead>{" "}
              <TableHead>Phase</TableHead> <TableHead>Priority</TableHead>{" "}
              <TableHead>NCA Deadline</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {activeIncidents.length === 0 ? (
              <TableRow>
                {" "}
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {" "}
                  No active incidents
                </TableCell>{" "}
              </TableRow>
            ) : (
              activeIncidents.slice(0, 10).map((incident) => (
                <TableRow key={incident.id} data-testid={`incident-row-${incident.id}`}>
                  {" "}
                  <TableCell>
                    {" "}
                    <div>
                      {" "}
                      <p className="font-medium">{incident.incidentNumber}</p>{" "}
                      <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                        {incident.title}
                      </p>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <ClassificationBadge classification={incident.doraClassification} />{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <PhaseBadge phase={incident.currentPhase} />{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <PriorityBadge priority={incident.priority} />{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {incident.ncaNotificationDue ? (
                      <span className="text-sm">
                        {format(new Date(incident.ncaNotificationDue), "MMM d, HH:mm")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>{" "}
                </TableRow>
              ))
            )}
          </TableBody>{" "}
        </Table>{" "}
      </ScrollArea>{" "}
    </div>
  );
}

function SLADashboardTab() {
  const {
    data: slaDashboard,
    isLoading,
    isError,
  } = useQuery<SLADashboard>({
    queryKey: ["/api/mica-dora/sla-dashboard"],
  });

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  const total =
    (slaDashboard?.compliant || 0) + (slaDashboard?.at_risk || 0) + (slaDashboard?.breached || 0);
  const compliantPct = total > 0 ? ((slaDashboard?.compliant || 0) / total) * 100 : 100;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card className="border-green-500/30 bg-green-500/5">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <CheckCircle className="h-8 w-8 text-green-600" />{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Compliant</p>{" "}
                <p className="text-3xl font-bold text-green-600">
                  {slaDashboard?.compliant || 0}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <Clock className="h-8 w-8 text-yellow-600" />{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">At Risk</p>{" "}
                <p className="text-3xl font-bold text-yellow-600">
                  {slaDashboard?.at_risk || 0}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-red-500/30 bg-red-500/5">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <AlertTriangle className="h-8 w-8 text-red-600" />{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Breached</p>{" "}
                <p className="text-3xl font-bold text-red-600">
                  {slaDashboard?.breached || 0}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle className="text-base">24-Hour NCA Notification Compliance</CardTitle>{" "}
          <CardDescription>Overall SLA compliance rate</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between gap-4">
              {" "}
              <span className="text-sm text-muted-foreground">Compliance Rate</span>{" "}
              <span className="text-sm font-medium">{compliantPct.toFixed(1)}%</span>{" "}
            </div>{" "}
            <Progress value={compliantPct} className="h-3" />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {slaDashboard?.incidents &&
        slaDashboard.incidents.filter((i) => i.slaStatus !== "compliant").length > 0 && (
          <Card>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <CardTitle className="text-base">Incidents Requiring Attention</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <ScrollArea className="h-[200px]">
                {" "}
                <div className="space-y-2">
                  {" "}
                  {slaDashboard.incidents
                    .filter((i) => i.slaStatus !== "compliant")
                    .map((incident) => (
                      <div
                        key={incident.id}
                        className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50"
                        data-testid={`sla-incident-${incident.id}`}
                      >
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium">{incident.incidentNumber}</p>{" "}
                          <p className="text-sm text-muted-foreground truncate max-w-[300px]">
                            {incident.title}
                          </p>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge
                            variant={
                              incident.slaStatus === "breached" ? "destructive" : "secondary"
                            }
                            className={
                              incident.slaStatus === "at_risk"
                                ? "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-0"
                                : ""
                            }
                          >
                            {" "}
                            {incident.hoursRemaining}h {incident.minutesRemaining}m
                          </Badge>{" "}
                        </div>{" "}
                      </div>
                    ))}
                </div>{" "}
              </ScrollArea>{" "}
            </CardContent>{" "}
          </Card>
        )}
    </div>
  );
}

function MockDrillsTab() {
  const { toast } = useToast();
  const {
    data: drills,
    isLoading,
    isError,
  } = useQuery<MockDrill[]>({
    queryKey: ["/api/mica-dora/mock-drills"],
  });

  const nextDrill = drills?.find((d) => d.status === "pending");
  const completedDrills = drills?.filter((d) => d.status === "completed") || [];

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Mock Drill Exercises</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Test your incident response capabilities
          </p>{" "}
        </div>{" "}
        <Dialog>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-schedule-drill">
              {" "}
              <Calendar className="h-4 w-4 mr-2" /> Schedule Drill
            </Button>
          </DialogTrigger>{" "}
          <DialogContent>
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Schedule Mock Drill</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Schedule a new incident response training exercise for your team.
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="py-4 text-center text-muted-foreground">
              {" "}
              <TestTube className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />{" "}
              <p>Mock drill scheduling will be available in the full incident management module.</p>{" "}
              <Button
                variant="outline"
                className="mt-4"
                data-testid="button-go-to-incidents"
                asChild
              >
                <Link href="/mica-dora-incidents"> Go to Incident Management</Link>
              </Button>{" "}
            </div>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      {nextDrill && (
        <Card className="border-primary/30 bg-primary/5">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Calendar className="h-5 w-5 text-primary" />{" "}
              <CardTitle className="text-base">Next Scheduled Drill</CardTitle>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {" "}
              <div>
                {" "}
                <p className="font-medium">{nextDrill.name}</p>{" "}
                <p className="text-sm text-muted-foreground">{nextDrill.scenarioType}</p>{" "}
                <p className="text-sm text-muted-foreground mt-1">
                  {" "}
                  {nextDrill.startedAt &&
                    format(new Date(nextDrill.startedAt), "MMMM d, yyyy 'at' HH:mm")}
                </p>{" "}
              </div>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <Badge variant="outline">{nextDrill.participantCount} participants</Badge>{" "}
                <Button
                  size="sm"
                  data-testid="button-start-drill"
                  onClick={() => {
                    toast({
                      title: "Drill Started",
                      description: `Mock incident drill "${nextDrill?.name}" has`,
                    });
                    setLocation("/mica-dora-incidents");
                  }}
                >
                  {" "}
                  <Play className="h-4 w-4 mr-2" /> Start Drill
                </Button>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle className="text-base">Completed Drills</CardTitle>{" "}
          <CardDescription>Review past training exercises and findings</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {completedDrills.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {" "}
              <TestTube className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />{" "}
              <p>No completed drills yet</p>{" "}
              <p className="text-sm">
                Schedule your first mock drill to test incident response capabilities
              </p>{" "}
            </div>
          ) : (
            <ScrollArea className="h-[250px]">
              {" "}
              <div className="space-y-2">
                {" "}
                {completedDrills.map((drill) => (
                  <div
                    key={drill.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50"
                    data-testid={`drill-${drill.id}`}
                  >
                    {" "}
                    <div>
                      {" "}
                      <p className="font-medium">{drill.name}</p>{" "}
                      <p className="text-sm text-muted-foreground">{drill.scenarioType}</p>{" "}
                    </div>{" "}
                    <div className="text-right">
                      {" "}
                      <Badge
                        variant="outline"
                        className="bg-green-500/10 text-green-700 dark:text-green-400 border-0"
                      >
                        {" "}
                        Completed
                      </Badge>{" "}
                      <p className="text-xs text-muted-foreground mt-1">
                        {" "}
                        {drill.completedAt &&
                          formatDistanceToNow(new Date(drill.completedAt), { addSuffix: true })}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </ScrollArea>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function LiaisonHubTab() {
  const {
    data: engagements,
    isLoading,
    isError,
  } = useQuery<LiaisonEngagement[]>({
    queryKey: ["/api/mica-dora/liaison-engagements"],
  });

  const upcomingEngagements =
    engagements?.filter((e) => e.status === "scheduled" || e.status === "pending") || [];
  const recentEngagements = engagements?.filter((e) => e.status === "completed").slice(0, 5) || [];

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">NCA Liaison Hub</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Manage regulatory communications and engagements
          </p>{" "}
        </div>{" "}
        <div className="flex gap-2">
          {" "}
          <Button variant="outline" data-testid="button-nca-tracker" asChild>
            <Link href="/nca-passport-tracker">
              {" "}
              <MapPin className="h-4 w-4 mr-2" /> NCA Tracker
            </Link>
          </Button>{" "}
          <Dialog>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-contact-nca">
                {" "}
                <Phone className="h-4 w-4 mr-2" /> Contact NCA
              </Button>
            </DialogTrigger>{" "}
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Contact NCA</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Initiate a regulatory engagement with a National Competent Authority.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="py-4 text-center text-muted-foreground">
                {" "}
                <Building className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />{" "}
                <p>NCA contact management is available in the full liaison module.</p>{" "}
                <Button
                  variant="outline"
                  className="mt-4"
                  data-testid="button-go-to-liaison"
                  asChild
                >
                  <Link href="/regulatory-liaison"> Go to Regulatory Liaison</Link>
                </Button>{" "}
              </div>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-base">Upcoming Engagements</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {upcomingEngagements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {" "}
                <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />{" "}
                <p className="text-sm">No upcoming engagements</p>{" "}
              </div>
            ) : (
              <div className="space-y-2">
                {" "}
                {upcomingEngagements.map((engagement) => (
                  <div
                    key={engagement.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50"
                    data-testid={`engagement-${engagement.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Globe className="h-5 w-5 text-muted-foreground" />{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{engagement.regulatorName}</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          {engagement.liaisonType}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge variant="outline">{engagement.status}</Badge>{" "}
                  </div>
                ))}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-base">Recent Communications</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {recentEngagements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {" "}
                <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />{" "}
                <p className="text-sm">No recent communications</p>{" "}
              </div>
            ) : (
              <div className="space-y-2">
                {" "}
                {recentEngagements.map((engagement) => (
                  <div
                    key={engagement.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/50"
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <CheckCircle className="h-5 w-5 text-green-600" />{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{engagement.regulatorName}</p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {engagement.completedAt &&
                            formatDistanceToNow(new Date(engagement.completedAt), {
                              addSuffix: true,
                            })}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}

function ReadinessDashboardTab() {
  const { data, isLoading, isError } = useQuery<{ paths: ReadinessPath[] }>({
    queryKey: ["/api/readiness-paths"],
  });
  const paths = data?.paths;

  const activePaths = paths?.filter((p) => p.status !== "not_started") || [];
  const overallProgress =
    activePaths.length > 0
      ? Math.round(activePaths.reduce((sum, p) => sum + p.progress, 0) / activePaths.length)
      : 0;

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">Readiness Dashboard</h3>{" "}
          <p className="text-sm text-muted-foreground">
            Track your MiCA/DORA compliance readiness
          </p>{" "}
        </div>{" "}
        <div className="flex gap-2">
          {" "}
          <Button variant="outline" data-testid="button-view-paths" asChild>
            <Link href="/readiness-paths">
              {" "}
              <Target className="h-4 w-4 mr-2" /> View All Paths
            </Link>
          </Button>{" "}
          <Button data-testid="button-playbooks" asChild>
            <Link href="/implementation-playbook">
              {" "}
              <BookOpen className="h-4 w-4 mr-2" /> Playbooks
            </Link>
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <CardTitle className="text-base">Overall Readiness</CardTitle>{" "}
          <CardDescription>Combined progress</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between gap-4">
              {" "}
              <span className="text-sm text-muted-foreground">Overall Progress</span>{" "}
              <span className="text-lg font-bold">{overallProgress}%</span>{" "}
            </div>{" "}
            <Progress value={overallProgress} className="h-4" />{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {" "}
        {paths && paths.length > 0 ? (
          paths.slice(0, 6).map((path) => (
            <Card key={path.id} data-testid={`readiness-path-${path.id}`}>
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-start justify-between gap-4">
                  {" "}
                  <div className="flex-1">
                    {" "}
                    <h4 className="font-medium">{path.name}</h4>{" "}
                    <p className="text-sm text-muted-foreground line-clamp-2">{path.description}</p>{" "}
                    <div className="mt-3 space-y-1">
                      {" "}
                      <div className="flex items-center justify-between gap-4">
                        {" "}
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          {path.completedSteps} / {path.totalSteps} steps
                        </span>{" "}
                        <span className="text-xs font-medium">{path.progress}%</span>{" "}
                      </div>{" "}
                      <Progress value={path.progress} className="h-2" />{" "}
                    </div>{" "}
                  </div>{" "}
                  <Badge
                    variant="outline"
                    className={
                      path.status === "completed"
                        ? "bg-green-500/10 text-green-700 dark:text-green-400 border-0"
                        : path.status === "in_progress"
                          ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0"
                          : ""
                    }
                  >
                    {" "}
                    {(path.status || "unknown").replace("_", " ")}
                  </Badge>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))
        ) : (
          <Card className="col-span-2">
            {" "}
            <CardContent className="py-12 text-center text-muted-foreground">
              {" "}
              <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />{" "}
              <p>No readiness paths configured</p>{" "}
              <p className="text-sm">Start by setting up your compliance pathways</p>{" "}
              <Button variant="outline" className="mt-4" data-testid="button-setup-paths" asChild>
                <Link href="/readiness-paths"> Set Up Readiness Paths</Link>
              </Button>{" "}
            </CardContent>{" "}
          </Card>
        )}
      </div>{" "}
    </div>
  );
}

function OversightTab() {
  const { data: traces, isLoading: tracesLoading } = useQuery<any[]>({
    queryKey: ["/api/compliance/logic-traces"],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<any>({
    queryKey: ["/api/org-profile/fleet-settings"],
  });

  if (tracesLoading || settingsLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold">Autonomous Oversight</h3>
          <p className="text-sm text-muted-foreground">
            Monitor AI reasoning and fleet remediation parameters
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/regulatory/autonomous-fleet">
              <Settings className="h-4 w-4 mr-2" /> Fleet Settings
            </Link>
          </Button>
          <Button asChild>
            <Link href="/regulatory/logic-traces">
              <Activity className="h-4 w-4 mr-2" /> Reasoning History
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border border-primary/10 bg-primary/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <CardTitle className="text-base uppercase tracking-wider">Fleet Status</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Enable AI-Drafting for Remediation
              </span>
              <Badge
                className={
                  settings?.autoRemediationEnabled
                    ? "bg-green-500"
                    : "bg-muted text-muted-foreground"
                }
              >
                {settings?.autoRemediationEnabled ? "ACTIVE" : "DISABLED"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Drift Threshold</span>
              <span className="text-sm font-mono">
                {Math.round(parseFloat(settings?.driftThreshold || "0.6") * 100)}%
              </span>
            </div>
            <div className="pt-2">
              <p className="text-[10px] text-muted-foreground italic">
                Reasoning Model: Claude-3.5-Sonnet (Production)
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-blue-500/10 bg-blue-500/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-base uppercase tracking-wider">
                Recent Logic Traces
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {traces?.slice(0, 3).map((trace) => (
                <Link key={trace.id} href={`/regulatory/logic-trace/${trace.id}`}>
                  <div className="p-3 rounded-lg bg-background/80 border border-blue-500/10 hover:border-blue-500/30 transition-all cursor-pointer space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-blue-600">
                        {trace.event || "Sentinel Sync"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(trace.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 italic">
                      {trace.details?.griotAdvice ||
                        trace.details?.summary ||
                        "Analyzing institutional impact..."}
                    </p>
                  </div>
                </Link>
              ))}
              <Button variant="ghost" size="sm" className="w-full text-[10px] h-6" asChild>
                <Link href="/regulatory/logic-traces">
                  VIEW ALL TRACES <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function MicaDoraHub() {
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useTabUrl(location, "incidents", [
    "incidents",
    "sla",
    "drills",
    "liaison",
    "readiness",
    "oversight",
  ]);
  const { toast } = useToast();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: isErrorStats,
  } = useQuery<DashboardStats>({
    queryKey: ["/api/mica-dora/incidents/stats"],
  });

  const {
    data: slaDashboard,
    isLoading: slaLoading,
    isError: isErrorSla,
  } = useQuery<SLADashboard>({
    queryKey: ["/api/mica-dora/incidents/sla-dashboard"],
  });

  const { data: drills } = useQuery<MockDrill[]>({
    queryKey: ["/api/mica-dora/mock-drills"],
  });

  const nextDrill = drills?.find((d) => d.status === "pending");
  const slaCompliance = slaDashboard
    ? Math.round(
        ((slaDashboard.compliant || 0) /
          ((slaDashboard.compliant || 0) +
            (slaDashboard.at_risk || 0) +
            (slaDashboard.breached || 0) || 1)) *
          100,
      )
    : 100;

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-7xl" data-testid="mica-dora-hub">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight">
            <GlossaryTerm termKey="mica">MiCA</GlossaryTerm>/
            <GlossaryTerm termKey="dora">DORA</GlossaryTerm> Mission Control
          </h1>{" "}
          <p className="text-muted-foreground">
            EU crypto regulation incident management and operational resilience
          </p>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-2">
          {" "}
          <Button data-testid="button-report-incident" asChild>
            <Link href="/mica-dora-incidents">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Report Incident
            </Link>
          </Button>{" "}
          <Dialog>
            {" "}
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-quick-drill">
                {" "}
                <TestTube className="h-4 w-4 mr-2" /> Schedule Drill
              </Button>
            </DialogTrigger>{" "}
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Schedule Mock Drill</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Schedule a mock drill to test your incident response capabilities.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="py-4 text-center text-muted-foreground">
                {" "}
                <TestTube className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />{" "}
                <p>Access the full mock drill management in the Incidents module.</p>{" "}
                <Button variant="outline" className="mt-4" asChild>
                  <Link href="/mica-dora-incidents"> Go to Incidents</Link>
                </Button>{" "}
              </div>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
          <Dialog>
            {" "}
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-quick-contact-nca">
                {" "}
                <Phone className="h-4 w-4 mr-2" /> Contact NCA
              </Button>
            </DialogTrigger>{" "}
            <DialogContent>
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Contact NCA</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Initiate contact with a National Competent Authority.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="py-4 text-center text-muted-foreground">
                {" "}
                <Building className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />{" "}
                <p>NCA contact management is available in the Liaison Hub tab.</p>{" "}
                <Button variant="outline" className="mt-4" onClick={() => setActiveTab("liaison")}>
                  {" "}
                  Go to Liaison Hub
                </Button>{" "}
              </div>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <KPICard
          title="Active Incidents"
          value={statsLoading ? "-" : stats?.activeIncidents || 0}
          subtitle={`${stats?.totalIncidents || 0} total incidents`}
          icon={AlertTriangle}
          variant={stats?.activeIncidents && stats.activeIncidents > 5 ? "danger" : "default"}
        />{" "}
        <KPICard
          title="SLA Compliance"
          value={slaLoading ? "-" : `${slaCompliance}%`}
          subtitle="24-hour NCA notification"
          icon={Timer}
          variant={slaCompliance < 80 ? "danger" : slaCompliance < 95 ? "warning" : "success"}
        />{" "}
        <KPICard
          title="Next Drill"
          value={nextDrill ? format(new Date(nextDrill.startedAt), "MMM d") : "None"}
          subtitle={nextDrill ? nextDrill.name : "No drills scheduled"}
          icon={TestTube}
        />{" "}
        <KPICard
          title="NCA Notifications"
          value={stats?.pendingNcaNotifications || 0}
          subtitle="Pending submissions"
          icon={Globe}
          variant={(stats?.pendingNcaNotifications || 0) > 0 ? "warning" : "default"}
        />{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6" data-testid="hub-tabs">
          <TabsTrigger value="incidents" data-testid="tab-incidents">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2 hidden sm:inline" /> Incidents
          </TabsTrigger>{" "}
          <TabsTrigger value="sla" data-testid="tab-sla">
            {" "}
            <Timer className="h-4 w-4 mr-2 hidden sm:inline" /> SLA Dashboard
          </TabsTrigger>{" "}
          <TabsTrigger value="drills" data-testid="tab-drills">
            {" "}
            <TestTube className="h-4 w-4 mr-2 hidden sm:inline" /> Mock Drills
          </TabsTrigger>{" "}
          <TabsTrigger value="liaison" data-testid="tab-liaison">
            {" "}
            <Users className="h-4 w-4 mr-2 hidden sm:inline" /> Liaison Hub
          </TabsTrigger>{" "}
          <TabsTrigger value="readiness" data-testid="tab-readiness">
            {" "}
            <Target className="h-4 w-4 mr-2 hidden sm:inline" /> Readiness
          </TabsTrigger>{" "}
          <TabsTrigger value="oversight" data-testid="tab-oversight">
            {" "}
            <BrainCircuit className="h-4 w-4 mr-2 hidden sm:inline" /> Oversight
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="incidents" className="mt-4">
          {" "}
          <IncidentsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="sla" className="mt-4">
          {" "}
          <SLADashboardTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="drills" className="mt-4">
          {" "}
          <MockDrillsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="liaison" className="mt-4">
          {" "}
          <LiaisonHubTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="readiness" className="mt-4">
          {" "}
          <ReadinessDashboardTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="oversight" className="mt-4">
          {" "}
          <OversightTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
