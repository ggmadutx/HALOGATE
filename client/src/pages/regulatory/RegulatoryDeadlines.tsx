import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Clock,
  AlertTriangle,
  Calendar,
  Shield,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Globe,
  Coins,
  Building2,
  Scale,
  Zap,
  FileText,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
 linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
 linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "48px 48px",
        }}
      />{" "}
    </div>
  );
}

interface Deadline {
  id: string;
  regulation: string;
  description: string;
  deadline: Date;
  region: string;
  penalty: string;
  affectedEntities: string[];
  status: "upcoming" | "imminent" | "overdue" | "active";
  icon: typeof Shield;
  requirements: string[];
  halogateFeatures: string[];
}

const deadlines: Deadline[] = [
  {
    id: "dora",
    regulation: "DORA",
    description: "Digital Operational Resilience Act",
    deadline: new Date("2025-01-17"),
    region: "European Union",
    penalty: "Up to EUR 10M or 5% of annual turnover",
    affectedEntities: ["Banks", "Crypto Exchanges", "Payment Providers", "Investment Firms"],
    status: "active",
    icon: Shield,
    requirements: [
      "ICT risk management framework",
      "Digital operational resilience testing",
      "Third-party risk management",
      "ICT incident reporting",
      "Information sharing arrangements",
    ],
    halogateFeatures: [
      "DORA Resilience Assessment",
      "Third-party risk monitoring",
      "Incident response automation",
      "ICT risk register",
    ],
  },
  {
    id: "mica",
    regulation: "MiCA",
    description: "Markets in Crypto-Assets Regulation",
    deadline: new Date("2025-07-01"),
    region: "European Union",
    penalty: "Up to EUR 5M or 3% of annual turnover",
    affectedEntities: ["Crypto Exchanges", "Custodians", "Stablecoin Issuers", "Token Issuers"],
    status: "active",
    icon: Coins,
    requirements: [
      "CASP authorization application",
      "Capital requirements",
      "Governance arrangements",
      "White paper requirements",
      "Client asset safeguarding",
    ],
    halogateFeatures: [
      "MiCA Readiness Assessment",
      "Authorization document generation",
      "Reserve attestation",
      "White paper templates",
    ],
  },
  {
    id: "travel-rule",
    regulation: "Travel Rule",
    description: "FATF Recommendation 16",
    deadline: new Date("2024-01-01"),
    region: "Global (FATF Members)",
    penalty: "License revocation, criminal penalties",
    affectedEntities: ["VASPs", "Crypto Exchanges", "Custodians"],
    status: "active",
    icon: Globe,
    requirements: [
      "Originator information collection",
      "Beneficiary information collection",
      "VASP counterparty verification",
      "Transaction threshold monitoring",
      "Secure data transmission",
    ],
    halogateFeatures: [
      "IVMS101 message generation",
      "VASP verification",
      "Travel Rule automation",
      "Compliance proof packages",
    ],
  },
  {
    id: "gdpr-ai",
    regulation: "EU AI Act",
    description: "Artificial Intelligence Act",
    deadline: new Date("2025-08-02"),
    region: "European Union",
    penalty: "Up to EUR 35M or 7% of global turnover",
    affectedEntities: [
      "AI System Providers",
      "Financial Institutions using AI",
      "Crypto firms with AI",
    ],
    status: "active",
    icon: Zap,
    requirements: [
      "AI risk classification",
      "High-risk AI compliance",
      "Transparency requirements",
      "Human oversight mechanisms",
      "Data governance for AI training",
    ],
    halogateFeatures: [
      "AI Risk Assessment",
      "Model governance",
      "AI inventory management",
      "Bias monitoring",
    ],
  },
  {
    id: "sec-custody",
    regulation: "SEC Custody Rule",
    description: "Enhanced safeguarding requirements for qualified custodians of digital",
    deadline: new Date("2025-10-01"),
    region: "United States",
    penalty: "Enforcement actions, fines, registration revocation",
    affectedEntities: ["Investment Advisors", "Crypto Custodians", "Digital Asset Platforms"],
    status: "active",
    icon: Building2,
    requirements: [
      "Qualified custodian requirements",
      "Written agreements",
      "Segregation of assets",
      "Annual audit requirements",
      "Client notification",
    ],
    halogateFeatures: [
      "Custody control framework",
      "Audit trail management",
      "Asset segregation verification",
      "Client reporting",
    ],
  },
];

function CountdownTimer({ deadline, status }: { deadline: Date; status: string }) {
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const diff = deadline.getTime() - now.getTime();

      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds };
    };

    setTimeRemaining(calculateTime());
    const interval = setInterval(() => {
      setTimeRemaining(calculateTime());
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline]);

  if (status === "overdue") {
    return (
      <div className="flex items-center gap-2 text-red-500" data-testid="status-overdue">
        {" "}
        <XCircle className="h-5 w-5" />{" "}
        <span className="font-semibold">OVERDUE - Immediate action required</span>{" "}
      </div>
    );
  }

  if (status === "active") {
    return (
      <div className="flex items-center gap-2 text-yellow-500" data-testid="status-active">
        {" "}
        <AlertTriangle className="h-5 w-5" />{" "}
        <span className="font-semibold">Already in effect</span>{" "}
      </div>
    );
  }

  const isUrgent = timeRemaining.days < 90;
  const isCritical = timeRemaining.days < 30;

  return (
    <div
      className={`flex gap-3 ${isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : ""}`}
    >
      {" "}
      <div className="text-center">
        {" "}
        <div
          className={`text-3xl font-bold ${isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : ""}`}
        >
          {" "}
          {timeRemaining.days}
        </div>{" "}
        <div className="text-xs text-muted-foreground uppercase">Days</div>{" "}
      </div>{" "}
      <div className="text-2xl font-light">:</div>{" "}
      <div className="text-center">
        {" "}
        <div
          className={`text-3xl font-bold ${isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : ""}`}
        >
          {" "}
          {String(timeRemaining.hours).padStart(2, "0")}
        </div>{" "}
        <div className="text-xs text-muted-foreground uppercase">Hours</div>{" "}
      </div>{" "}
      <div className="text-2xl font-light">:</div>{" "}
      <div className="text-center">
        {" "}
        <div
          className={`text-3xl font-bold ${isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : ""}`}
        >
          {" "}
          {String(timeRemaining.minutes).padStart(2, "0")}
        </div>{" "}
        <div className="text-xs text-muted-foreground uppercase">Mins</div>{" "}
      </div>{" "}
      <div className="text-2xl font-light">:</div>{" "}
      <div className="text-center">
        {" "}
        <div
          className={`text-3xl font-bold ${isCritical ? "text-red-500" : isUrgent ? "text-orange-500" : ""}`}
        >
          {" "}
          {String(timeRemaining.seconds).padStart(2, "0")}
        </div>{" "}
        <div className="text-xs text-muted-foreground uppercase">Secs</div>{" "}
      </div>{" "}
    </div>
  );
}

function DeadlineCard({ deadline }: { deadline: Deadline }) {
  const now = new Date();
  const daysUntil = Math.ceil(
    (deadline.deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  const isOverdue = deadline.status === "overdue" || daysUntil < 0;
  const isActive = deadline.status === "active";
  const isUrgent = daysUntil < 90 && daysUntil > 0;
  const isCritical = daysUntil < 30 && daysUntil > 0;

  return (
    <Card
      className={`${isOverdue ? "border-red-500/50 bg-red-500/5" : isCritical ? "border-red-500/50" : isUrgent ? "border-orange-500/50" : isActive ? "border-yellow-500/50" : ""}`}
      data-testid={`card-deadline-${deadline.id}`}
    >
      {" "}
      <CardHeader>
        {" "}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <div
              className={`p-3 rounded-md ${
                isCritical
                  ? "bg-red-500/10 text-red-500"
                  : isUrgent
                    ? "bg-orange-500/10 text-orange-500"
                    : isActive
                      ? "bg-yellow-500/10 text-yellow-500"
                      : "bg-primary/10 text-primary"
              }`}
            >
              {" "}
              <deadline.icon className="h-6 w-6" />{" "}
            </div>{" "}
            <div>
              {" "}
              <CardTitle className="flex items-center gap-2 flex-wrap">
                {" "}
                {deadline.regulation}
                {isOverdue && (
                  <Badge variant="destructive" data-testid={`badge-overdue-${deadline.id}`}>
                    Overdue
                  </Badge>
                )}
                {isCritical && !isOverdue && <Badge variant="destructive">Critical</Badge>}
                {isUrgent && !isCritical && !isOverdue && (
                  <Badge
                    variant="outline"
                    className="bg-orange-500/10 text-orange-600 dark:text-orange-400"
                  >
                    Urgent
                  </Badge>
                )}
                {isActive && !isOverdue && (
                  <Badge
                    variant="outline"
                    className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                  >
                    Active
                  </Badge>
                )}
              </CardTitle>{" "}
              <CardDescription className="mt-1">{deadline.description}</CardDescription>{" "}
            </div>{" "}
          </div>{" "}
          <Badge variant="outline">{deadline.region}</Badge>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-6">
        {" "}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <div className="text-sm text-muted-foreground mb-1">Deadline</div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="font-medium">
                {" "}
                {deadline.deadline.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>{" "}
            </div>{" "}
          </div>{" "}
          <CountdownTimer deadline={deadline.deadline} status={deadline.status} />{" "}
        </div>{" "}
        <Separator />{" "}
        <div className="grid md:grid-cols-2 gap-6">
          {" "}
          <div>
            {" "}
            <div className="text-sm font-medium mb-3">Key Requirements</div>{" "}
            <ul className="space-y-2">
              {" "}
              {deadline.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />{" "}
                  <span>{req}</span>{" "}
                </li>
              ))}
            </ul>{" "}
          </div>{" "}
          <div>
            {" "}
            <div className="text-sm font-medium mb-3">Halogate Features</div>{" "}
            <ul className="space-y-2">
              {" "}
              {deadline.halogateFeatures.map((feature, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  {" "}
                  <Zap className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />{" "}
                  <span>{feature}</span>{" "}
                </li>
              ))}
            </ul>{" "}
          </div>{" "}
        </div>{" "}
        <Separator />{" "}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <div className="text-sm text-muted-foreground mb-1">Potential Penalty</div>{" "}
            <div className="flex items-center gap-2 text-red-500">
              {" "}
              <AlertTriangle className="h-4 w-4" />{" "}
              <span className="font-medium">{deadline.penalty}</span>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex gap-2 flex-wrap">
            {" "}
            <Button
              variant="outline"
              size="sm"
              asChild
              data-testid={`button-assess-${deadline.id}`}
            >
              <Link href="/compliance-gap-assessment">
                {" "}
                <FileText className="mr-2 h-4 w-4" /> Assess Readiness
              </Link>
            </Button>{" "}
            <Button size="sm" asChild data-testid={`button-start-${deadline.id}`}>
              <Link href="/pilot">
                {" "}
                Start Preparing <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        <div>
          {" "}
          <div className="text-sm text-muted-foreground mb-2">Affected Entities</div>{" "}
          <div className="flex gap-2 flex-wrap">
            {" "}
            {deadline.affectedEntities.map((entity, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {entity}
              </Badge>
            ))}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

export default function RegulatoryDeadlines() {
  const { user } = useAuth();
  const sortedDeadlines = [...deadlines].sort((a, b) => {
    if (a.status === "active" && b.status !== "active") return -1;
    if (b.status === "active" && a.status !== "active") return 1;
    return a.deadline.getTime() - b.deadline.getTime();
  });

  const criticalCount = deadlines.filter((d) => {
    const days = Math.ceil((d.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days < 30 && days > 0;
  }).length;

  const urgentCount = deadlines.filter((d) => {
    const days = Math.ceil((d.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days >= 30 && days < 90;
  }).length;

  const activeCount = deadlines.filter((d) => d.status === "active").length;

  const overdueCount = deadlines.filter((d) => {
    const days = Math.ceil((d.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return d.status === "overdue" || days < 0;
  }).length;

  return (
    <div className="min-h-screen bg-background relative">
      {" "}
      <GradientBackground />{" "}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {" "}
        <div className="container flex h-14 items-center justify-between gap-4">
          {" "}
          <Link href="/" className="flex items-center gap-2">
            {" "}
            <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
            <span className="font-semibold">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            {user ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="container py-8 relative z-10">
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <div className="flex items-center justify-center gap-2 mb-4">
              {" "}
              <Clock className="h-8 w-8 text-primary" />{" "}
            </div>{" "}
            <h1 className="text-2xl font-bold mb-2">Regulatory Deadline Tracker</h1>{" "}
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Stay ahead of critical compliance deadlines
            </p>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {" "}
            <Card className="border-red-500/50 bg-red-500/5">
              {" "}
              <CardContent className="pt-6 text-center">
                {" "}
                <div className="text-2xl font-bold text-red-500" data-testid="count-overdue">
                  {overdueCount}
                </div>{" "}
                <div className="text-sm text-muted-foreground">Overdue</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-red-500/50">
              {" "}
              <CardContent className="pt-6 text-center">
                {" "}
                <div className="text-2xl font-bold text-red-500" data-testid="count-critical">
                  {criticalCount}
                </div>{" "}
                <div className="text-sm text-muted-foreground">Critical (&lt;30 days)</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-orange-500/50">
              {" "}
              <CardContent className="pt-6 text-center">
                {" "}
                <div className="text-2xl font-bold text-orange-500" data-testid="count-urgent">
                  {urgentCount}
                </div>{" "}
                <div className="text-sm text-muted-foreground">Urgent (30-90 days)</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-yellow-500/50">
              {" "}
              <CardContent className="pt-6 text-center">
                {" "}
                <div className="text-2xl font-bold text-yellow-500" data-testid="count-active">
                  {activeCount}
                </div>{" "}
                <div className="text-sm text-muted-foreground">Already Active</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            {sortedDeadlines.map((deadline) => (
              <DeadlineCard key={deadline.id} deadline={deadline} />
            ))}
          </div>{" "}
          <Card className="mt-8">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                {" "}
                <div className="text-center md:text-left">
                  {" "}
                  <h3 className="text-xl font-semibold mb-2">
                    Don't wait until it's too late
                  </h3>{" "}
                  <p className="text-muted-foreground">Get compliant in weeks, not months</p>{" "}
                </div>{" "}
                <div className="flex gap-3 flex-wrap">
                  {" "}
                  <Button variant="outline" asChild data-testid="button-gap-assessment">
                    <Link href="/compliance-gap-assessment">
                      {" "}
                      <FileText className="mr-2 h-4 w-4" /> Free Assessment
                    </Link>
                  </Button>{" "}
                  <Button asChild data-testid="button-start-pilot">
                    <Link href="/pilot">
                      {" "}
                      Start Free Pilot <ArrowRight className="ml-2 h-4 w-4" />{" "}
                    </Link>
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
