import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Clock,
  TrendingUp,
  FileText,
  CheckCircle2,
  Building2,
  Sparkles,
  Target,
  Zap,
  Award,
  ChevronRight,
} from "lucide-react";

export default function CaseStudies() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Case Studies" }]}>
      {" "}
      <div data-testid="case-studies-page">
        {" "}
        <div className="max-w-4xl mx-auto pt-6 px-6">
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
        {/* Hero Section */}
        <section className="relative py-24 px-6 overflow-hidden" data-testid="section-hero">
          {" "}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />{" "}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />{" "}
          <div className="max-w-4xl mx-auto text-center relative">
            {" "}
            <Badge
              variant="outline"
              className="mb-6 border-primary/40 bg-primary/10 text-primary px-4 py-1.5"
              data-testid="badge-hero"
            >
              {" "}
              <Sparkles className="h-3.5 w-3.5 mr-2" /> Customer Success
            </Badge>{" "}
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text"
              data-testid="text-hero-title"
            >
              {" "}
              Real Results from
              <br /> <span className="text-primary">Real Implementation</span>{" "}
            </h1>{" "}
            <p
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
              data-testid="text-hero-subtitle"
            >
              We built Halogate's compliance program using our
            </p>{" "}
          </div>{" "}
        </section>{" "}
        {/* Featured Case Study */}
        <section className="py-16 px-6" data-testid="section-featured">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <Card className="overflow-hidden border-0 shadow-2xl bg-gradient-to-br from-card via-card to-primary/5">
              {" "}
              <div className="grid lg:grid-cols-5 gap-0">
                {" "}
                {/* Left Column - Main Content */}
                <div className="lg:col-span-3 p-8 lg:p-12">
                  {" "}
                  <div className="flex items-center gap-3 mb-6">
                    {" "}
                    <div className="p-2.5 rounded-xl bg-primary/15 border border-primary/20">
                      {" "}
                      <Shield className="h-5 w-5 text-primary" />{" "}
                    </div>{" "}
                    <Badge
                      variant="secondary"
                      className="bg-emerald-500/15 text-emerald-500 border-emerald-500/20"
                    >
                      {" "}
                      <CheckCircle2 className="h-3 w-3 mr-1.5" /> Verified Story
                    </Badge>{" "}
                  </div>{" "}
                  <h2
                    className="text-2xl md:text-3xl font-bold mb-4"
                    data-testid="text-featured-title"
                  >
                    {" "}
                    Halogate: 30-Day Compliance Journey
                  </h2>{" "}
                  <p className="text-muted-foreground mb-8 leading-relaxed">
                    We used our own platform to build a
                  </p>{" "}
                  <div className="space-y-4 mb-8">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="mt-1 p-1 rounded-full bg-primary/20">
                        {" "}
                        <Target className="h-3.5 w-3.5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="font-medium">Challenge:</span>{" "}
                        <span className="text-muted-foreground ml-2">
                          Pre-revenue startup needing enterprise credibility
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="mt-1 p-1 rounded-full bg-primary/20">
                        {" "}
                        <Zap className="h-3.5 w-3.5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="font-medium">Approach:</span>{" "}
                        <span className="text-muted-foreground ml-2">
                          Automated policy generation + AI-assisted controls mapping
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="mt-1 p-1 rounded-full bg-emerald-500/20">
                        {" "}
                        <Award className="h-3.5 w-3.5 text-emerald-500" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="font-medium">Outcome:</span>{" "}
                        <span className="text-muted-foreground ml-2">
                          85% SOC 2 readiness in 30 days
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button size="lg" className="gap-2" asChild data-testid="button-read-story">
                    <Link href="/case-studies/compliance-journey">
                      {" "}
                      Read the Full Story
                      <ArrowRight className="h-4 w-4" />{" "}
                    </Link>
                  </Button>{" "}
                </div>{" "}
                {/* Right Column - Stats */}
                <div className="lg:col-span-2 bg-muted/30 p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-border/50">
                  {" "}
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-6">
                    {" "}
                    Key Results
                  </h3>{" "}
                  <div className="space-y-6">
                    {" "}
                    <div className="p-5 rounded-xl bg-background/60 border border-border/50">
                      {" "}
                      <div className="flex items-baseline gap-2 mb-1">
                        {" "}
                        <span className="text-4xl font-bold text-primary">15</span>{" "}
                        <span className="text-muted-foreground">policies</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">
                        Complete security documentation
                      </p>{" "}
                    </div>{" "}
                    <div className="p-5 rounded-xl bg-background/60 border border-border/50">
                      {" "}
                      <div className="flex items-baseline gap-2 mb-1">
                        {" "}
                        <span className="text-4xl font-bold text-emerald-500">85%</span>{" "}
                        <span className="text-muted-foreground">ready</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">
                        SOC 2 Type I assessment score
                      </p>{" "}
                    </div>{" "}
                    <div className="p-5 rounded-xl bg-background/60 border border-border/50">
                      {" "}
                      <div className="flex items-baseline gap-2 mb-1">
                        {" "}
                        <span className="text-4xl font-bold text-blue-500">30</span>{" "}
                        <span className="text-muted-foreground">days</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">From zero to audit-ready</p>{" "}
                    </div>{" "}
                    <div className="p-5 rounded-xl bg-background/60 border border-border/50">
                      {" "}
                      <div className="flex items-baseline gap-2 mb-1">
                        {" "}
                        <span className="text-4xl font-bold text-amber-500">$70K+</span>{" "}
                        <span className="text-muted-foreground">saved</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">
                        vs. traditional consulting
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* What We Documented */}
        <section className="py-16 px-6 bg-muted/20" data-testid="section-documented">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-4">What's in the Case Study</h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Transparent documentation of our process, decisions
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-3 gap-6">
              {" "}
              <Card className="hover-elevate" data-testid="card-policy-framework">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4">
                    {" "}
                    <FileText className="h-5 w-5 text-primary" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-2">Policy Framework</h3>{" "}
                  <p className="text-sm text-muted-foreground mb-4">
                    15 policies covering access control, incident
                  </p>{" "}
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    <Badge variant="outline" className="text-xs">
                      SOC 2
                    </Badge>{" "}
                    <Badge variant="outline" className="text-xs">
                      ISO 27001
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="hover-elevate" data-testid="card-readiness-assessment">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="p-3 rounded-xl bg-emerald-500/10 w-fit mb-4">
                    {" "}
                    <TrendingUp className="h-5 w-5 text-emerald-500" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-2">Readiness Assessment</h3>{" "}
                  <p className="text-sm text-muted-foreground mb-4">
                    Gap analysis, control mapping
                  </p>{" "}
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    <Badge variant="outline" className="text-xs">
                      Gap Analysis
                    </Badge>{" "}
                    <Badge variant="outline" className="text-xs">
                      Controls
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="hover-elevate" data-testid="card-timeline-process">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="p-3 rounded-xl bg-blue-500/10 w-fit mb-4">
                    {" "}
                    <Clock className="h-5 w-5 text-blue-500" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-2">Timeline & Process</h3>{" "}
                  <p className="text-sm text-muted-foreground mb-4">
                    Day-by-day breakdown of what we did, what
                  </p>{" "}
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    <Badge variant="outline" className="text-xs">
                      30 Days
                    </Badge>{" "}
                    <Badge variant="outline" className="text-xs">
                      Lessons
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Additional Case Studies Section */}
        <section className="py-16 px-6" data-testid="section-additional-studies">
          {" "}
          <div className="max-w-3xl mx-auto text-center">
            {" "}
            <Badge variant="outline" className="mb-6 border-muted-foreground/30">
              {" "}
              <Building2 className="h-3 w-3 mr-1.5" /> Customer Stories
            </Badge>{" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-4"> Customer Case Studies</h2>{" "}
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Additional case studies are being developed as we
            </p>{" "}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {" "}
              <Button size="lg" asChild data-testid="button-start-trial">
                <Link href="/trial-signup">
                  {" "}
                  Start Your Journey
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-contact">
                <Link href="/request-demo">
                  {" "}
                  Talk to Us
                  <ChevronRight className="ml-1 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* CTA Section */}
        <section
          className="py-20 px-6 bg-gradient-to-b from-muted/30 to-background"
          data-testid="section-cta"
        >
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {" "}
              Ready to Write Your Success Story?
            </h2>{" "}
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">Join the platform</p>{" "}
            <Button size="lg" className="px-8" asChild data-testid="button-get-started">
              <Link href="/trial-signup">
                {" "}
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
