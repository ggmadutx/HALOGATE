import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import ProductTour from "@/components/public/ProductTour";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Play,
  CheckCircle2,
  BarChart3,
  Shield,
  FileText,
  Bell,
  Users,
  Zap,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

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
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)",
        }}
      />{" "}
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)",
        }}
      />{" "}
    </div>
  );
}

export default function ProductTourPage() {
  const [tourOpen, setTourOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleStartTour = () => {
    setTourOpen(true);
    toast({
      title: "Product Tour Started",
      description: "Navigate through the interactive tour to explore Halogate's",
    });
  };

  const handleBookDemo = () => {
    setLocation("/request-demo");
  };

  const features = [
    {
      icon: <BarChart3 className="h-8 w-8 text-primary" />,
      title: "Compliance Dashboard",
      description: "Real-time visibility into your compliance posture",
    },
    {
      icon: <Shield className="h-8 w-8 text-primary" />,
      title: "Control Library",
      description: "300+ pre-built controls mapped to MiCA, DORA, and",
    },
    {
      icon: <FileText className="h-8 w-8 text-primary" />,
      title: "Evidence Management",
      description: "Centralized vault with blockchain anchoring and version control",
    },
    {
      icon: <Bell className="h-8 w-8 text-primary" />,
      title: "Incident Response",
      description: "DORA-compliant incident management with 4-hour notification tracking",
    },
    {
      icon: <Users className="h-8 w-8 text-primary" />,
      title: "Third-Party Risk",
      description: "Automated vendor risk management with SOC 2 collection",
    },
    {
      icon: <Zap className="h-8 w-8 text-primary" />,
      title: "Workflow Automation",
      description: "Automate evidence collection and repetitive compliance tasks",
    },
  ];

  const breadcrumbs = [{ label: "Tools" }, { label: "Product Tour" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div data-testid="product-tour-page">
        {" "}
        <main className="container py-16">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="mb-8">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
            <div className="text-center mb-12">
              {" "}
              <h1 className="text-5xl font-bold mb-4" data-testid="text-hero-title">
                {" "}
                <span className="text-foreground">See </span>{" "}
                <span className="text-primary">Halogate</span>{" "}
                <span className="text-foreground"> in Action</span>{" "}
              </h1>{" "}
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Take an interactive tour of the compliance
              </p>{" "}
              <Button
                size="lg"
                onClick={handleStartTour}
                className="text-lg px-8 py-6"
                data-testid="button-start-tour-hero"
              >
                {" "}
                <Play className="mr-2 h-6 w-6" /> Start Interactive Tour (5 minutes)
              </Button>{" "}
            </div>{" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {" "}
              <Card data-testid="card-stat-time">
                {" "}
                <CardContent className="pt-6 text-center">
                  {" "}
                  <p className="text-4xl font-bold text-primary mb-2">6-8 mo</p>{" "}
                  <p className="text-muted-foreground">Average time to MiCA authorization</p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-stat-evidence">
                {" "}
                <CardContent className="pt-6 text-center">
                  {" "}
                  <p className="text-4xl font-bold text-primary mb-2">80%</p>{" "}
                  <p className="text-muted-foreground">Evidence auto-collected</p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-stat-hours">
                {" "}
                <CardContent className="pt-6 text-center">
                  {" "}
                  <p className="text-4xl font-bold text-primary mb-2">400+ hrs</p>{" "}
                  <p className="text-muted-foreground">Saved per authorization cycle</p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="mb-16">
              {" "}
              <h2
                className="text-3xl font-bold text-center mb-8"
                data-testid="text-features-heading"
              >
                {" "}
                What You'll See in the Tour
              </h2>{" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {" "}
                {features.map((feature, index) => (
                  <Card key={index} className="hover-elevate" data-testid={`card-feature-${index}`}>
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="mb-2">{feature.icon}</div>{" "}
                      <CardTitle className="text-lg">{feature.title}</CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <CardDescription>{feature.description}</CardDescription>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </div>{" "}
            <Card className="bg-primary text-primary-foreground mb-16" data-testid="card-benefits">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-2xl">
                  Why Crypto Companies Choose Halogate
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {" "}
                  <div className="flex items-start space-x-3">
                    {" "}
                    <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-1" />{" "}
                    <div>
                      {" "}
                      <p className="font-semibold mb-1">Crypto-Native Compliance</p>{" "}
                      <p className="opacity-90">
                        Built specifically for MiCA, DORA, and Travel Rule requirements
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start space-x-3">
                    {" "}
                    <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-1" />{" "}
                    <div>
                      {" "}
                      <p className="font-semibold mb-1">Automated Evidence Collection</p>{" "}
                      <p className="opacity-90">
                        Integrate with AWS, GCP, Chainalysis, and 50+ tools
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start space-x-3">
                    {" "}
                    <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-1" />{" "}
                    <div>
                      {" "}
                      <p className="font-semibold mb-1">NCA Audit-Ready</p>{" "}
                      <p className="opacity-90">
                        Export compliant reports for regulatory submissions in 1 click
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start space-x-3">
                    {" "}
                    <CheckCircle2 className="h-6 w-6 flex-shrink-0 mt-1" />{" "}
                    <div>
                      {" "}
                      <p className="font-semibold mb-1">Expert Support</p>{" "}
                      <p className="opacity-90">
                        Compliance officers with crypto experience guide your implementation
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-2 border-primary/20" data-testid="card-cta">
              {" "}
              <CardHeader className="text-center">
                {" "}
                <CardTitle className="text-2xl mb-2">
                  Ready to Automate Your Compliance?
                </CardTitle>{" "}
                <CardDescription className="text-lg">
                  Start with the interactive tour, then book a
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="flex flex-col items-center space-y-4">
                {" "}
                <div className="flex gap-4 flex-wrap justify-center">
                  {" "}
                  <Button
                    size="lg"
                    onClick={handleStartTour}
                    variant="outline"
                    data-testid="button-take-tour-cta"
                  >
                    {" "}
                    <Play className="mr-2 h-5 w-5" /> Take Interactive Tour
                  </Button>{" "}
                  <Button size="lg" onClick={handleBookDemo} data-testid="button-book-demo">
                    {" "}
                    Book Live Demo
                    <ArrowRight className="ml-2 h-5 w-5" />{" "}
                  </Button>{" "}
                </div>{" "}
                <p className="text-sm text-muted-foreground">
                  No credit card required • Setup in
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="mt-16 text-center">
              {" "}
              <Card className="max-w-3xl mx-auto" data-testid="card-value-prop">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <p className="text-lg italic text-muted-foreground mb-4">
                    Halogate automates the tedious compliance work
                  </p>{" "}
                  <p className="font-semibold text-primary">
                    Designed for crypto-native companies navigating complex regulatory landscapes
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
        {tourOpen && <ProductTour onClose={() => setTourOpen(false)} />}
      </div>{" "}
    </PublicLayout>
  );
}
