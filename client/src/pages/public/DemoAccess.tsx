import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Shield,
  AlertCircle,
  Loader2,
  BookOpen,
  FileText,
  AlertTriangle,
  Building2,
  Database,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import { queryClient } from "@/lib/queryClient";

interface ScenarioMeta {
  scenario: string;
  name: string;
  description: string;
  orgName: string;
  sampleData: {
    frameworks: string[];
    policies: number;
    risks: number;
    vendors: number;
    assets: number;
    incidents: number;
  };
}

interface LinkInfo {
  label: string;
  prospectName: string;
  scenario?: string | null;
  scenarioMeta?: ScenarioMeta | null;
}

export default function DemoAccess() {
  const [, params] = useRoute("/demo/:token");
  const [, setLocation] = useLocation();
  const token = params?.token || "";

  const [status, setStatus] = useState<"loading" | "valid" | "invalid" | "entering" | "error">(
    "loading",
  );
  const [linkInfo, setLinkInfo] = useState<LinkInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    fetch(`/api/demo-access/validate/${token}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.valid) {
          setStatus("valid");
          setLinkInfo({
            label: data.label,
            prospectName: data.prospectName,
            scenario: data.scenario,
            scenarioMeta: data.scenarioMeta,
          });
        } else {
          setStatus("invalid");
        }
      })
      .catch(() => setStatus("error"));
  }, [token]);

  const enterDemo = async () => {
    setStatus("entering");
    try {
      const res = await fetch(`/api/demo-access/enter/${token}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to enter demo");
      }

      localStorage.removeItem("halogate_demo_welcomed");
      localStorage.setItem("halogate_demo_token", token);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.href = "/dashboard";
    } catch (err: any) {
      setErrorMessage(err.message);
      setStatus("error");
    }
  };

  const meta = linkInfo?.scenarioMeta;

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-background p-4"
      data-testid="demo-access-page"
    >
      {" "}
      <div className="w-full max-w-lg">
        {" "}
        <div className="mb-4">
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
        </div>{" "}
        <Card className="w-full">
          {" "}
          <CardHeader className="text-center">
            {" "}
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              {" "}
              <Shield className="h-6 w-6 text-primary" />{" "}
            </div>{" "}
            <CardTitle data-testid="text-demo-title">Halogate Demo Access</CardTitle>{" "}
            <CardDescription>
              {" "}
              {status === "loading" && "Validating your access link..."}
              {status === "valid" && `Welcome, ${linkInfo?.prospectName}`}
              {status === "invalid" && "This demo link is invalid or has expired"}
              {status === "entering" && "Setting up your demo environment..."}
              {status === "error" && "Something went wrong"}
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="flex flex-col items-center gap-4">
            {" "}
            {status === "loading" && (
              <Loader2
                className="h-8 w-8 animate-spin text-muted-foreground"
                data-testid="demo-loading"
              />
            )}
            {status === "valid" && linkInfo && (
              <div className="w-full space-y-4">
                {" "}
                <p
                  className="text-sm text-muted-foreground text-center"
                  data-testid="text-demo-description"
                >
                  {" "}
                  You've been invited to explore the <strong>{linkInfo.label}</strong> demo
                  environment. This gives you read-only access to the Halogate compliance platform.
                </p>{" "}
                {meta && (
                  <div className="rounded-md border p-4 space-y-3" data-testid="demo-scenario-info">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <ShieldCheck className="h-4 w-4 text-primary shrink-0" />{" "}
                      <span className="text-sm font-medium" data-testid="text-scenario-name">
                        {meta.name}
                      </span>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">{meta.description}</p>{" "}
                    <div className="flex flex-wrap gap-1">
                      {" "}
                      {meta.sampleData.frameworks.map((fw) => (
                        <Badge
                          key={fw}
                          variant="secondary"
                          className="text-xs"
                          data-testid={`badge-framework-${fw}`}
                        >
                          {" "}
                          {fw}
                        </Badge>
                      ))}
                    </div>{" "}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <FileText className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.policies} policies</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <AlertTriangle className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.risks} risks</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <Building2 className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.vendors} vendors</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <Database className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.assets} assets</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <BookOpen className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.frameworks.length} frameworks</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {" "}
                        <AlertCircle className="h-3 w-3 shrink-0" />{" "}
                        <span>{meta.sampleData.incidents} incidents</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                )}
                <Button onClick={enterDemo} className="w-full" data-testid="button-enter-demo">
                  {" "}
                  Enter Demo
                </Button>{" "}
              </div>
            )}
            {status === "entering" && (
              <div className="flex flex-col items-center gap-3">
                {" "}
                <Loader2
                  className="h-8 w-8 animate-spin text-primary"
                  data-testid="demo-entering"
                />{" "}
                <p className="text-sm text-muted-foreground">Preparing your environment...</p>{" "}
              </div>
            )}
            {status === "invalid" && (
              <div className="flex flex-col items-center gap-3">
                {" "}
                <AlertCircle className="h-8 w-8 text-destructive" />{" "}
                <p className="text-sm text-muted-foreground text-center">
                  This link may have expired or been
                </p>{" "}
                <Button
                  variant="outline"
                  onClick={() => setLocation("/")}
                  data-testid="button-go-home"
                >
                  {" "}
                  Go to Homepage
                </Button>{" "}
              </div>
            )}
            {status === "error" && (
              <div className="flex flex-col items-center gap-3">
                {" "}
                <AlertCircle className="h-8 w-8 text-destructive" />{" "}
                <p className="text-sm text-muted-foreground text-center">
                  {" "}
                  {errorMessage || "An unexpected error occurred. Please try again."}
                </p>{" "}
                <Button
                  variant="outline"
                  onClick={() => setStatus("valid")}
                  data-testid="button-retry-demo"
                >
                  {" "}
                  Try Again
                </Button>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
