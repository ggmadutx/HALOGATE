import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Building2,
  ClipboardCheck,
  Link2,
  FileText,
  Shield,
  Database,
  BarChart3,
  Users,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  Lock,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  href: string;
  completed: boolean;
  icon: typeof Building2;
}

const initialChecklist: ChecklistItem[] = [
  {
    id: "profile",
    title: "Complete company profile",
    description: "Add your company details and compliance preferences",
    href: "/settings",
    completed: false,
    icon: Building2,
  },
  {
    id: "assessment",
    title: "Run first compliance assessment",
    description: "Identify gaps in your current compliance posture",
    href: "/compliance-gap-assessment",
    completed: false,
    icon: ClipboardCheck,
  },
  {
    id: "integration",
    title: "Connect first integration",
    description: "Link your blockchain or data sources",
    href: "/integrations",
    completed: false,
    icon: Link2,
  },
  {
    id: "report",
    title: "Generate first report",
    description: "Create your first compliance report",
    href: "/reports",
    completed: false,
    icon: FileText,
  },
];

const featureCards = [
  {
    title: "Data Inventory",
    description: "Map and classify your data assets",
    href: "/sovereign/inventory",
    icon: Database,
  },
  {
    title: "Policy Templates",
    description: "Access 50+ pre-built compliance policy templates",
    href: "/policy-workspace?tab=template-library",
    icon: FileText,
  },
  {
    title: "Compliance Dashboard",
    description: "Monitor your compliance health",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    title: "DSAR Management",
    description: "Handle data subject access requests efficiently",
    href: "/dsar-management",
    icon: Users,
  },
  {
    title: "Audit Readiness",
    description: "Prepare for audits with automated evidence collection",
    href: "/audit-readiness",
    icon: Shield,
  },
  {
    title: "Regulatory Intelligence",
    description: "Stay updated on MiCA, DORA, and global regulations",
    href: "/regulatory-intelligence",
    icon: Sparkles,
  },
];

export default function TrialDashboard() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(initialChecklist);

  const trialDaysRemaining = 14;
  const completedItems = checklist.filter((item) => item.completed).length;
  const progressPercentage = (completedItems / checklist.length) * 100;

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)),
    );
  };

  return (
    <div className="min-h-screen bg-background" data-testid="trial-dashboard-page">
      {" "}
      <header className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          {" "}
          <Link href="/" className="flex items-center gap-3">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-10 w-10 rounded-lg object-cover"
            />{" "}
            <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            <Badge variant="outline" className="gap-2" data-testid="badge-trial-days">
              {" "}
              <Clock className="w-3 h-3" /> {trialDaysRemaining} days remaining
            </Badge>{" "}
            <Button variant="default" size="sm" asChild data-testid="button-upgrade-header">
              <Link href="/pricing">Upgrade</Link>
            </Button>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <Alert
        className="rounded-none border-x-0 bg-amber-500/10 border-amber-500/20"
        data-testid="alert-trial-limitations"
      >
        {" "}
        <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
        <AlertDescription className="flex items-center justify-between">
          {" "}
          <span className="text-amber-600 dark:text-amber-400">
            {" "}
            Trial includes limited features. Upgrade for full access to all compliance tools.
          </span>{" "}
          <Button variant="ghost" className="text-amber-600 dark:text-amber-400 p-0 h-auto" asChild>
            <Link href="/pricing" data-testid="link-view-plans">
              {" "}
              View Plans <ChevronRight className="w-4 h-4 ml-1" />{" "}
            </Link>
          </Button>{" "}
        </AlertDescription>{" "}
      </Alert>{" "}
      <main className="py-8 px-6">
        {" "}
        <div className="max-w-7xl mx-auto space-y-8">
          {" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                asChild
                data-testid="button-back"
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold tracking-tight" data-testid="text-welcome">
                  {" "}
                  Welcome to your trial!
                </h1>{" "}
                <p className="text-muted-foreground mt-1">
                  {" "}
                  You have {trialDaysRemaining} days to explore Halogate's compliance platform.
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <Card
              className="p-4 flex items-center gap-4 min-w-[200px]"
              data-testid="card-trial-countdown"
            >
              {" "}
              <div className="p-3 rounded-full bg-primary/10">
                {" "}
                <Clock className="w-6 h-6 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-days-remaining">
                  {" "}
                  {trialDaysRemaining}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Days left</p>{" "}
              </div>{" "}
            </Card>{" "}
          </div>{" "}
          <Card data-testid="card-quick-start">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ClipboardCheck className="w-5 h-5 text-primary" /> Quick Start Checklist
              </CardTitle>{" "}
              <CardDescription>Complete these steps to get the most</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <Progress
                  value={progressPercentage}
                  className="flex-1"
                  data-testid="progress-checklist"
                />{" "}
                <span
                  className="text-sm text-muted-foreground whitespace-nowrap"
                  data-testid="text-progress"
                >
                  {" "}
                  {completedItems} of {checklist.length} complete
                </span>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                {checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-4 rounded-lg border bg-card hover-elevate transition-colors"
                    data-testid={`checklist-item-${item.id}`}
                  >
                    {" "}
                    <Checkbox
                      id={item.id}
                      checked={item.completed}
                      onCheckedChange={() => toggleChecklistItem(item.id)}
                      className="mt-1"
                      data-testid={`checkbox-${item.id}`}
                    />{" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <label
                        htmlFor={item.id}
                        className={`font-medium cursor-pointer ${
                          item.completed ? "line-through text-muted-foreground" : ""
                        }`}
                      >
                        {" "}
                        {item.title}
                      </label>{" "}
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {" "}
                        {item.description}
                      </p>{" "}
                    </div>{" "}
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="shrink-0"
                      data-testid={`button-${item.id}`}
                    >
                      <Link href={item.href}>
                        {" "}
                        <item.icon className="w-4 h-4 mr-2" /> Start
                        <ArrowRight className="w-4 h-4 ml-2" />{" "}
                      </Link>
                    </Button>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div>
            {" "}
            <h2 className="text-xl font-semibold mb-4">Explore Features</h2>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {featureCards.map((feature) => (
                <Card
                  key={feature.title}
                  className="hover-elevate transition-colors"
                  data-testid={`feature-card-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="p-2 rounded-md bg-primary/10">
                        {" "}
                        <feature.icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <CardTitle className="text-base">{feature.title}</CardTitle>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <p className="text-sm text-muted-foreground"> {feature.description}</p>{" "}
                    <Button variant="outline" size="sm" asChild className="w-full">
                      <Link href={feature.href}>
                        {" "}
                        Explore
                        <ArrowRight className="w-4 h-4 ml-2" />{" "}
                      </Link>
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
          <Card
            className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20"
            data-testid="card-upgrade-cta"
          >
            {" "}
            <CardContent className="py-8">
              {" "}
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                {" "}
                <div className="flex items-center gap-4">
                  {" "}
                  <div className="p-3 rounded-full bg-primary/20">
                    {" "}
                    <Lock className="w-6 h-6 text-primary" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h3 className="text-lg font-semibold">Ready to go live?</h3>{" "}
                    <p className="text-muted-foreground">
                      Unlock unlimited access to all compliance
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <Button size="lg" asChild data-testid="button-view-pricing">
                  <Link href="/pricing">
                    {" "}
                    View Pricing
                    <ArrowRight className="w-4 h-4 ml-2" />{" "}
                  </Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
