import { useState } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { ComplianceScorecard } from "@/components/public/ComplianceScorecard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Clock,
  FileText,
  Target,
} from "lucide-react";
import { Link } from "wouter";

export default function ComplianceScorecardPage() {
  const [showScorecard, setShowScorecard] = useState(false);

  if (showScorecard) {
    return (
      <PublicLayout>
        {" "}
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {" "}
          <div className="mb-6">
            {" "}
            <Button variant="ghost" onClick={() => setShowScorecard(false)} className="mb-4">
              {" "}
              ← Back to Overview
            </Button>{" "}
          </div>{" "}
          <ComplianceScorecard />{" "}
        </div>{" "}
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {" "}
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {" "}
        {/* Hero Section */}
        <div className="text-center mb-16">
          {" "}
          <Badge className="mb-4" variant="secondary">
            {" "}
            Free Compliance Assessment
          </Badge>{" "}
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            {" "}
            What's Your Compliance Readiness Score?
          </h1>{" "}
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Take our 5-minute assessment to discover your
          </p>{" "}
          <Button size="lg" onClick={() => setShowScorecard(true)} className="text-lg px-8">
            {" "}
            Start Free Assessment
            <ArrowRight className="ml-2 h-5 w-5" />{" "}
          </Button>{" "}
        </div>{" "}
        {/* Benefits Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <Clock className="h-8 w-8 mb-2 text-primary" />{" "}
              <CardTitle className="text-lg">5 Minutes</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Quick 16-question assessment covering all critical
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <Target className="h-8 w-8 mb-2 text-primary" />{" "}
              <CardTitle className="text-lg">Personalized Results</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Get your compliance score with category breakdown
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <FileText className="h-8 w-8 mb-2 text-primary" />{" "}
              <CardTitle className="text-lg">Detailed Report</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Receive actionable recommendations
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <Shield className="h-8 w-8 mb-2 text-primary" />{" "}
              <CardTitle className="text-lg">Expert Guidance</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground">
                Based on best practices from MiCA, DORA,
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        {/* What You'll Discover Section */}
        <div className="mb-16">
          {" "}
          <h2 className="text-3xl font-bold text-center mb-8"> What You'll Discover</h2>{" "}
          <div className="grid md:grid-cols-3 gap-8">
            {" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">Legal & Regulatory Posture</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Your organization's readiness for MiCA authorization,
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">ICT & Operational Resilience</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    DORA compliance status including incident management,
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">AML/CFT Controls</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Travel Rule implementation, transaction monitoring, suspicious
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">Governance & Documentation</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Policy management, risk assessments, board oversight
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">Data Protection & Privacy</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    GDPR compliance, data subject rights, consent
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start gap-3">
                {" "}
                <CheckCircle2 className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold mb-1">Critical Gap Analysis</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Identify high-priority issues that could block
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {/* Scoring Bands */}
        <Card className="mb-16">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-2xl">Understanding Your Score</CardTitle>{" "}
            <CardDescription>Your compliance readiness score is calculated</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="flex items-start gap-4 p-4 border rounded-lg bg-green-50 dark:bg-green-950/20">
              {" "}
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-500 text-white font-bold text-xl flex-shrink-0">
                {" "}
                80+
              </div>{" "}
              <div>
                {" "}
                <h3 className="font-semibold text-green-700 dark:text-green-400 mb-1">
                  {" "}
                  Strong Compliance Posture
                </h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Your organization is well-prepared for regulatory
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-4 p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-950/20">
              {" "}
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-yellow-500 text-white font-bold text-xl flex-shrink-0">
                {" "}
                50-79
              </div>{" "}
              <div>
                {" "}
                <h3 className="font-semibold text-yellow-700 dark:text-yellow-400 mb-1">
                  {" "}
                  Developing Compliance Program
                </h3>{" "}
                <p className="text-sm text-muted-foreground">
                  You have foundational controls in place but
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-start gap-4 p-4 border rounded-lg bg-red-50 dark:bg-red-950/20">
              {" "}
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500 text-white font-bold text-xl flex-shrink-0">
                {" "}
                &lt;50
              </div>{" "}
              <div>
                {" "}
                <h3 className="font-semibold text-red-700 dark:text-red-400 mb-1">
                  {" "}
                  Significant Gaps - Immediate Action Needed
                </h3>{" "}
                <p className="text-sm text-muted-foreground">
                  Critical compliance gaps present regulatory and
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* Platform Capabilities */}
        <div className="bg-muted/50 rounded-lg p-8 mb-16">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-2xl font-bold mb-2">Built for Regulatory Readiness</h2>{" "}
            <p className="text-muted-foreground">Automated compliance scoring</p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {" "}
            <div>
              {" "}
              <div className="text-3xl font-bold text-primary mb-2">75+</div>{" "}
              <div className="text-sm text-muted-foreground">
                Regulatory Frameworks Covered
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <div className="text-3xl font-bold text-primary mb-2">8</div>{" "}
              <div className="text-sm text-muted-foreground">Compliance Domains Assessed</div>{" "}
            </div>{" "}
            <div>
              {" "}
              <div className="text-3xl font-bold text-primary mb-2">Instant</div>{" "}
              <div className="text-sm text-muted-foreground">Automated Scoring Results</div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {/* CTA Section */}
        <div className="text-center">
          {" "}
          <Card className="bg-primary text-primary-foreground">
            {" "}
            <CardContent className="p-8">
              {" "}
              <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>{" "}
              <p className="text-lg mb-6 opacity-90">
                {" "}
                Take the assessment now and receive your personalized compliance roadmap in minutes.
              </p>{" "}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {" "}
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => setShowScorecard(true)}
                  className="text-lg"
                >
                  {" "}
                  Start Free Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />{" "}
                </Button>{" "}
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="border-primary-foreground/20 hover:bg-primary-foreground/10"
                >
                  <Link href="/request-demo"> Book a Live Demo</Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
