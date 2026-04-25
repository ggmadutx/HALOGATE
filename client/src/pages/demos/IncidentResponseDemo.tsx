/**
 * Incident Response Demo (Client-Side Simulation)
 *
 * This is an interactive demo/simulation that runs entirely in the browser.
 * All incident data, jurisdiction selections, stakeholder notifications,
 * and timeline state are local and will be lost on page refresh.
 * In production, incidents would be persisted to the database with full
 * audit trails, automated regulatory deadline tracking, and real
 * notification dispatch to stakeholders.
 */
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle,
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  Globe,
  FileText,
  Bell,
  Play,
  ArrowRight,
  AlertCircle,
  Timer,
  Send,
  User,
  Building,
  Scale,
  Zap,
  ArrowLeft,
  Calendar,
  RefreshCw,
} from "lucide-react";

type Phase = "detection" | "assessment" | "notification" | "resolution";
type Severity = "low" | "medium" | "high" | "critical";

interface Jurisdiction {
  id: string;
  name: string;
  regulation: string;
  deadline: number;
  affected: boolean;
  notified: boolean;
}

interface Stakeholder {
  id: string;
  name: string;
  role: string;
  icon: typeof User;
  status: "pending" | "notifying" | "notified" | "acknowledged";
  notifiedAt?: string;
}

interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: string;
  phase: Phase;
  severity?: Severity;
}

const initialJurisdictions: Jurisdiction[] = [
  {
    id: "eu",
    name: "European Union",
    regulation: "GDPR",
    deadline: 72,
    affected: false,
    notified: false,
  },
  {
    id: "uk",
    name: "United Kingdom",
    regulation: "UK GDPR",
    deadline: 72,
    affected: false,
    notified: false,
  },
  {
    id: "ca",
    name: "California",
    regulation: "CCPA/CPRA",
    deadline: 72,
    affected: false,
    notified: false,
  },
  {
    id: "ny",
    name: "New York",
    regulation: "SHIELD Act",
    deadline: 24,
    affected: false,
    notified: false,
  },
  { id: "br", name: "Brazil", regulation: "LGPD", deadline: 48, affected: false, notified: false },
  {
    id: "sg",
    name: "Singapore",
    regulation: "PDPA",
    deadline: 72,
    affected: false,
    notified: false,
  },
];

const initialStakeholders: Stakeholder[] = [
  { id: "dpo", name: "Data Protection Officer", role: "DPO", icon: Shield, status: "pending" },
  { id: "legal", name: "Legal Counsel", role: "Legal", icon: Scale, status: "pending" },
  {
    id: "regulators",
    name: "Regulatory Authorities",
    role: "Regulators",
    icon: Building,
    status: "pending",
  },
  {
    id: "affected",
    name: "Affected Data Subjects",
    role: "Affected Parties",
    icon: Users,
    status: "pending",
  },
];

const phaseInfo: Record<Phase, { label: string; description: string; icon: typeof AlertTriangle }> =
  {
    detection: {
      label: "Detection",
      description: "Identify and document the breach incident",
      icon: AlertTriangle,
    },
    assessment: {
      label: "Assessment",
      description: "Evaluate severity and scope of impact",
      icon: Shield,
    },
    notification: {
      label: "Notification",
      description: "Notify stakeholders and regulators",
      icon: Bell,
    },
    resolution: {
      label: "Resolution",
      description: "Remediate and document lessons learned",
      icon: CheckCircle2,
    },
  };

const severityConfig: Record<
  Severity,
  { label: string; color: string; bgClass: string; description: string }
> = {
  low: {
    label: "Low",
    color: "text-green-600",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    description: "Minimal data exposure, no sensitive PII",
  },
  medium: {
    label: "Medium",
    color: "text-yellow-600",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    description: "Limited PII exposure, contained scope",
  },
  high: {
    label: "High",
    color: "text-orange-600",
    bgClass: "bg-orange-100 dark:bg-orange-900/30",
    description: "Significant PII exposure, multiple systems",
  },
  critical: {
    label: "Critical",
    color: "text-red-600",
    bgClass: "bg-red-100 dark:bg-red-900/30",
    description: "Mass PII breach, financial/health data",
  },
};

export default function IncidentResponseDemo() {
  const [currentPhase, setCurrentPhase] = useState<Phase>("detection");
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [jurisdictions, setJurisdictions] = useState<Jurisdiction[]>(initialJurisdictions);
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>(initialStakeholders);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [incidentStartTime, setIncidentStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (incidentStartTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - incidentStartTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [incidentStartTime]);

  const addLogEntry = (action: string, phase: Phase, sev?: Severity) => {
    const entry: ActivityLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      action,
      phase,
      severity: sev,
    };
    setActivityLog((prev) => [entry, ...prev]);
  };

  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getDeadlineStatus = (
    deadline: number,
  ): { remaining: string; isUrgent: boolean; isExpired: boolean } => {
    if (!incidentStartTime) return { remaining: `${deadline}h`, isUrgent: false, isExpired: false };
    const deadlineSeconds = deadline * 3600;
    const remaining = deadlineSeconds - elapsedTime;
    if (remaining <= 0) return { remaining: "EXPIRED", isUrgent: true, isExpired: true };
    const hrs = Math.floor(remaining / 3600);
    const mins = Math.floor((remaining % 3600) / 60);
    return {
      remaining: `${hrs}h ${mins}m`,
      isUrgent: remaining < 3600 * 6,
      isExpired: false,
    };
  };

  const startIncident = () => {
    setIncidentStartTime(new Date());
    setCurrentPhase("detection");
    addLogEntry("Breach incident detected and logged", "detection");
    toast({
      title: "Incident Response Initiated",
      description: "Timer started",
    });
  };

  const handleSeveritySelect = (sev: Severity) => {
    setSeverity(sev);
    addLogEntry(`Severity assessed as ${severityConfig[sev].label}`, "assessment", sev);
    if (currentPhase === "detection") {
      setCurrentPhase("assessment");
      addLogEntry("Moved to Assessment phase", "assessment");
    }
  };

  const toggleJurisdiction = (id: string) => {
    setJurisdictions((prev) =>
      prev.map((j) => (j.id === id ? { ...j, affected: !j.affected } : j)),
    );
    const jurisdiction = jurisdictions.find((j) => j.id === id);
    if (jurisdiction) {
      addLogEntry(
        `${jurisdiction.name} (${jurisdiction.regulation}) ${jurisdiction.affected ? "removed from" : "added to"} affected jurisdictions`,
        "assessment",
      );
    }
  };

  const proceedToNotification = () => {
    setCurrentPhase("notification");
    addLogEntry("Assessment complete. Proceeding to notification phase", "notification");
    toast({
      title: "Notification Phase Started",
      description: "Begin notifying stakeholders according to jurisdiction requirements",
    });
  };

  const notifyStakeholder = async (id: string) => {
    setStakeholders((prev) => prev.map((s) => (s.id === id ? { ...s, status: "notifying" } : s)));

    const stakeholder = stakeholders.find((s) => s.id === id);
    if (stakeholder) {
      addLogEntry(`Initiating notification to ${stakeholder.name}`, "notification");
    }

    await new Promise((r) => setTimeout(r, 1500));

    setStakeholders((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: "notified", notifiedAt: new Date().toLocaleTimeString() } : s,
      ),
    );

    if (stakeholder) {
      addLogEntry(`${stakeholder.name} notified`, "notification");
      toast({
        title: "Stakeholder Notified",
        description: `${stakeholder.name}has been notified of the incident`,
      });
    }
  };

  const notifyJurisdiction = async (id: string) => {
    const jurisdiction = jurisdictions.find((j) => j.id === id);
    if (!jurisdiction) return;

    addLogEntry(
      `Submitting regulatory notification to ${jurisdiction.name} (${jurisdiction.regulation})`,
      "notification",
    );

    await new Promise((r) => setTimeout(r, 2000));

    setJurisdictions((prev) => prev.map((j) => (j.id === id ? { ...j, notified: true } : j)));

    addLogEntry(`Regulatory notification submitted to ${jurisdiction.name}`, "notification");
    toast({
      title: "Regulatory Notification Sent",
      description: `${jurisdiction.regulation}notification submitted to${jurisdiction.name}`,
    });
  };

  const proceedToResolution = () => {
    setCurrentPhase("resolution");
    addLogEntry("All notifications complete. Proceeding to resolution phase", "resolution");
  };

  const completeIncident = () => {
    addLogEntry("Incident response completed. Generating post-incident report", "resolution");
    toast({
      title: "Incident Response Complete",
      description: "Post-incident report generated",
    });
    setIsSimulating(false);
  };

  const resetDemo = () => {
    setCurrentPhase("detection");
    setSeverity(null);
    setJurisdictions(initialJurisdictions);
    setStakeholders(initialStakeholders);
    setActivityLog([]);
    setIncidentStartTime(null);
    setElapsedTime(0);
    setIsSimulating(false);
  };

  const affectedJurisdictions = jurisdictions.filter((j) => j.affected);
  const notifiedStakeholders = stakeholders.filter(
    (s) => s.status === "notified" || s.status === "acknowledged",
  );
  const notifiedRegulators = affectedJurisdictions.filter((j) => j.notified);

  const phaseProgress: Record<Phase, number> = {
    detection: incidentStartTime ? 100 : 0,
    assessment: severity && affectedJurisdictions.length > 0 ? 100 : severity ? 50 : 0,
    notification:
      notifiedStakeholders.length > 0
        ? (notifiedStakeholders.length / stakeholders.length) * 100
        : 0,
    resolution: currentPhase === "resolution" ? 50 : 0,
  };

  const overallProgress = Object.values(phaseProgress).reduce((a, b) => a + b, 0) / 4;

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="border-b bg-card">
        {" "}
        <div className="container mx-auto px-6 py-4">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back-to-demos"
                asChild
                aria-label="Go back"
              >
                <Link href="/demos">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-demo-title">
                  Incident Response Demo
                </h1>{" "}
                <p className="text-muted-foreground">Breach management workflow simulation</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-3 flex-wrap">
              {" "}
              {incidentStartTime && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
                  {" "}
                  <Timer className="h-4 w-4 text-muted-foreground" />{" "}
                  <span className="font-mono text-sm font-medium" data-testid="text-elapsed-time">
                    {" "}
                    {formatTime(elapsedTime)}
                  </span>{" "}
                </div>
              )}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Shield className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={resetDemo} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo
              </Button>{" "}
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  {" "}
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <div className="mb-6">
          {" "}
          <div className="flex items-center justify-between gap-4 mb-3">
            {" "}
            <span className="text-sm font-medium">Overall Progress</span>{" "}
            <span className="text-sm text-muted-foreground">
              {Math.round(overallProgress)}%
            </span>{" "}
          </div>{" "}
          <Progress value={overallProgress} className="h-2" data-testid="progress-overall" />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {" "}
          {(["detection", "assessment", "notification", "resolution"] as Phase[]).map(
            (phase, idx) => {
              const info = phaseInfo[phase];
              const Icon = info.icon;
              const isActive = currentPhase === phase;
              const isComplete = phaseProgress[phase] === 100;
              const isPast =
                (["detection", "assessment", "notification", "resolution"] as Phase[]).indexOf(
                  currentPhase,
                ) > idx;

              return (
                <Card
                  key={phase}
                  className={isActive ? "ring-2 ring-primary" : ""}
                  data-testid={`card-phase-${phase}`}
                >
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <CardTitle className="text-base flex items-center gap-2">
                        {" "}
                        <div
                          className={`p-2 rounded-md ${isActive ? "bg-primary/10" : "bg-muted"}`}
                        >
                          {" "}
                          <Icon
                            className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`}
                          />{" "}
                        </div>{" "}
                        {info.label}
                      </CardTitle>{" "}
                      {isComplete && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                      {isActive && !isComplete && (
                        <Badge variant="secondary" className="text-xs">
                          Active
                        </Badge>
                      )}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <p className="text-xs text-muted-foreground mb-2">{info.description}</p>{" "}
                    <Progress value={phaseProgress[phase]} className="h-1" />{" "}
                  </CardContent>{" "}
                </Card>
              );
            },
          )}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {!incidentStartTime && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-destructive" /> Start Incident Response
                  </CardTitle>{" "}
                  <CardDescription>Begin the breach incident intake process</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Button onClick={startIncident} size="lg" data-testid="button-start-incident">
                    {" "}
                    <Play className="h-4 w-4 mr-2" /> Initiate Incident Response
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {incidentStartTime && currentPhase !== "resolution" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Severity Assessment</CardTitle>{" "}
                  <CardDescription>Evaluate the severity of the data</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {" "}
                    {(["low", "medium", "high", "critical"] as Severity[]).map((sev) => {
                      const config = severityConfig[sev];
                      return (
                        <button
                          key={sev}
                          onClick={() => handleSeveritySelect(sev)}
                          className={`p-4 rounded-md border text-left transition-all ${
                            severity === sev
                              ? `${config.bgClass} border-current ring-2 ring-offset-2`
                              : "border-border hover-elevate"
                          }`}
                          data-testid={`button-severity-${sev}`}
                        >
                          {" "}
                          <div className={`font-semibold ${config.color}`}>{config.label}</div>{" "}
                          <div className="text-xs text-muted-foreground mt-1">
                            {config.description}
                          </div>{" "}
                        </button>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {incidentStartTime && severity && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <Globe className="h-5 w-5" /> Affected Jurisdictions
                      </CardTitle>{" "}
                      <CardDescription>Select all jurisdictions</CardDescription>{" "}
                    </div>{" "}
                    {currentPhase === "assessment" && affectedJurisdictions.length > 0 && (
                      <Button
                        onClick={proceedToNotification}
                        data-testid="button-proceed-notification"
                      >
                        {" "}
                        Proceed to Notification
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Button>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {" "}
                    {jurisdictions.map((jurisdiction) => {
                      const deadline = getDeadlineStatus(jurisdiction.deadline);
                      return (
                        <div
                          key={jurisdiction.id}
                          className={`flex items-center justify-between gap-3 p-3 rounded-md border ${
                            jurisdiction.affected ? "bg-muted/50" : ""
                          }`}
                          data-testid={`jurisdiction-${jurisdiction.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <Checkbox
                              id={jurisdiction.id}
                              checked={jurisdiction.affected}
                              onCheckedChange={() => toggleJurisdiction(jurisdiction.id)}
                              data-testid={`checkbox-jurisdiction-${jurisdiction.id}`}
                            />{" "}
                            <div>
                              {" "}
                              <label
                                htmlFor={jurisdiction.id}
                                className="font-medium cursor-pointer"
                              >
                                {" "}
                                {jurisdiction.name}
                              </label>{" "}
                              <div className="text-xs text-muted-foreground">
                                {" "}
                                {jurisdiction.regulation}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            {jurisdiction.affected && (
                              <>
                                {" "}
                                <div className="text-right">
                                  {" "}
                                  <div
                                    className={`text-sm font-mono ${
                                      deadline.isExpired
                                        ? "text-destructive"
                                        : deadline.isUrgent
                                          ? "text-orange-600"
                                          : "text-muted-foreground"
                                    }`}
                                  >
                                    {" "}
                                    {deadline.remaining}
                                  </div>{" "}
                                  <div className="text-xs text-muted-foreground">deadline</div>{" "}
                                </div>{" "}
                                {jurisdiction.notified ? (
                                  <Badge variant="default" className="bg-green-600">
                                    {" "}
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Notified
                                  </Badge>
                                ) : currentPhase === "notification" ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => notifyJurisdiction(jurisdiction.id)}
                                    data-testid={`button-notify-jurisdiction-${jurisdiction.id}`}
                                  >
                                    {" "}
                                    <Send className="h-3 w-3 mr-1" /> Notify
                                  </Button>
                                ) : (
                                  <Badge variant="outline">Pending</Badge>
                                )}
                              </>
                            )}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {currentPhase === "notification" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <Users className="h-5 w-5" /> Stakeholder Notifications
                      </CardTitle>{" "}
                      <CardDescription>
                        Notify all required stakeholders of the
                      </CardDescription>{" "}
                    </div>{" "}
                    {notifiedStakeholders.length === stakeholders.length &&
                      notifiedRegulators.length === affectedJurisdictions.length && (
                        <Button
                          onClick={proceedToResolution}
                          data-testid="button-proceed-resolution"
                        >
                          {" "}
                          Proceed to Resolution
                          <ArrowRight className="h-4 w-4 ml-2" />{" "}
                        </Button>
                      )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {stakeholders.map((stakeholder) => {
                      const Icon = stakeholder.icon;
                      return (
                        <div
                          key={stakeholder.id}
                          className="flex items-center justify-between gap-4 p-4 rounded-md border"
                          data-testid={`stakeholder-${stakeholder.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Icon className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="font-medium">{stakeholder.name}</div>{" "}
                              <div className="text-sm text-muted-foreground">
                                {stakeholder.role}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            {stakeholder.notifiedAt && (
                              <span className="text-xs text-muted-foreground">
                                {" "}
                                Notified at {stakeholder.notifiedAt}
                              </span>
                            )}
                            {stakeholder.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => notifyStakeholder(stakeholder.id)}
                                data-testid={`button-notify-stakeholder-${stakeholder.id}`}
                              >
                                {" "}
                                <Bell className="h-3 w-3 mr-1" /> Notify
                              </Button>
                            )}
                            {stakeholder.status === "notifying" && (
                              <Badge variant="secondary">
                                {" "}
                                <Clock className="h-3 w-3 mr-1 animate-pulse" /> Notifying...
                              </Badge>
                            )}
                            {stakeholder.status === "notified" && (
                              <Badge variant="default" className="bg-green-600">
                                {" "}
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Notified
                              </Badge>
                            )}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {currentPhase === "resolution" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-green-600" /> Incident Resolution
                  </CardTitle>{" "}
                  <CardDescription>
                    Document remediation actions, lessons learned
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {" "}
                      <div className="p-4 rounded-md bg-muted text-center">
                        {" "}
                        <div className="text-2xl font-bold">{formatTime(elapsedTime)}</div>{" "}
                        <div className="text-xs text-muted-foreground">
                          Total Response Time
                        </div>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted text-center">
                        {" "}
                        <div className="text-2xl font-bold">{notifiedStakeholders.length}</div>{" "}
                        <div className="text-xs text-muted-foreground">
                          Stakeholders Notified
                        </div>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted text-center">
                        {" "}
                        <div className="text-2xl font-bold">{notifiedRegulators.length}</div>{" "}
                        <div className="text-xs text-muted-foreground">
                          Regulators Notified
                        </div>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted text-center">
                        {" "}
                        <div className="text-2xl font-bold">{activityLog.length}</div>{" "}
                        <div className="text-xs text-muted-foreground">Actions Logged</div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      onClick={completeIncident}
                      className="w-full"
                      data-testid="button-complete-incident"
                    >
                      {" "}
                      <FileText className="h-4 w-4 mr-2" /> Generate Post-Incident Report
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            {severity && (
              <Card>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base">Incident Summary</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Severity</span>{" "}
                    <Badge
                      variant="outline"
                      className={severityConfig[severity].color}
                      data-testid="badge-severity"
                    >
                      {" "}
                      {severityConfig[severity].label}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Current Phase</span>{" "}
                    <Badge variant="secondary" data-testid="badge-phase">
                      {" "}
                      {phaseInfo[currentPhase].label}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Jurisdictions</span>{" "}
                    <span className="font-medium" data-testid="text-jurisdiction-count">
                      {" "}
                      {affectedJurisdictions.length}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-sm text-muted-foreground">Stakeholders</span>{" "}
                    <span className="font-medium">
                      {" "}
                      {notifiedStakeholders.length}/{stakeholders.length}
                    </span>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {affectedJurisdictions.length > 0 && (
              <Card>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Clock className="h-4 w-4" /> Deadline Countdown
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {affectedJurisdictions
                      .sort((a, b) => a.deadline - b.deadline)
                      .map((jurisdiction) => {
                        const deadline = getDeadlineStatus(jurisdiction.deadline);
                        return (
                          <div
                            key={jurisdiction.id}
                            className="flex items-center justify-between gap-2"
                            data-testid={`deadline-${jurisdiction.id}`}
                          >
                            {" "}
                            <div>
                              {" "}
                              <div className="text-sm font-medium">
                                {jurisdiction.regulation}
                              </div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {jurisdiction.name}
                              </div>{" "}
                            </div>{" "}
                            <div className="text-right">
                              {" "}
                              {jurisdiction.notified ? (
                                <Badge variant="default" className="bg-green-600 text-xs">
                                  {" "}
                                  Done
                                </Badge>
                              ) : (
                                <div
                                  className={`font-mono text-sm ${
                                    deadline.isExpired
                                      ? "text-destructive font-bold"
                                      : deadline.isUrgent
                                        ? "text-orange-600"
                                        : ""
                                  }`}
                                >
                                  {" "}
                                  {deadline.remaining}
                                </div>
                              )}
                            </div>{" "}
                          </div>
                        );
                      })}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <FileText className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-64">
                  {" "}
                  {activityLog.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-8">
                      {" "}
                      No activity yet. Start the incident response to begin logging.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {" "}
                      {activityLog.map((entry) => (
                        <div
                          key={entry.id}
                          className="text-sm border-l-2 border-muted pl-3 py-1"
                          data-testid={`log-entry-${entry.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {" "}
                            <span>{entry.timestamp}</span>{" "}
                            <Badge variant="outline" className="text-xs py-0">
                              {" "}
                              {phaseInfo[entry.phase].label}
                            </Badge>{" "}
                          </div>{" "}
                          <div className="mt-0.5">{entry.action}</div>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
