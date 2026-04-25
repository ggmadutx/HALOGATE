import { useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  CheckCircle2,
  TrendingUp,
  Clock,
  DollarSign,
  FileText,
  Shield,
  Target,
  Calendar,
  Award,
  ExternalLink,
  BookOpen,
  Lightbulb,
  ArrowLeft,
} from "lucide-react";

export default function ComplianceJourneyCaseStudy() {
  const breadcrumbs = [
    { label: "Case Studies", href: "/case-studies" },
    { label: "Compliance Journey" },
  ];

  useEffect(() => {
    document.title = "Halogate Compliance Journey Case Study: 0 to SOC 2 in 30 Days | Halogate";

    const metaDescription = document.querySelector('meta[name="description"]');
    const content =
      "Real case study: How Halogate built our own compliance program from scratch in 30 days. 15 security policies, 85% SOC 2 Type I ready, saved $50K-$90K. We practice what we preach.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const metrics = [
    { value: "15", label: "Security Policies Created", icon: FileText },
    { value: "85%", label: "SOC 2 Type I Ready", icon: Shield },
    { value: "30 days", label: "Time to Completion", icon: Clock },
    { value: "$50K-$90K", label: "Cost Savings", icon: DollarSign },
  ];

  const phases = [
    {
      phase: "Phase 1",
      title: "Foundational Assessment",
      duration: "Days 1-3",
      activities: [
        "Inventoried current security practices",
        "Mapped SOC 2, ISO 27001, GDPR, CCPA requirements",
        "Identified policy gaps and control weaknesses",
        "Created compliance roadmap with milestones",
      ],
    },
    {
      phase: "Phase 2",
      title: "Policy Development",
      duration: "Days 4-20",
      activities: [
        "Developed 15 security policies",
        "Used Halogate platform for templates and control mapping",
        "Covered multiple frameworks (not just SOC 2)",
        "Automated evidence collection guidance",
      ],
    },
    {
      phase: "Phase 3",
      title: "Control Implementation",
      duration: "Days 21-25",
      activities: [
        "Implemented MFA, RBAC, access controls",
        "Configured TLS 1.2+, AES-256 encryption",
        "Set up logging, monitoring, incident response",
        "Deployed change management workflow",
      ],
    },
    {
      phase: "Phase 4",
      title: "Documentation & Transparency",
      duration: "Days 26-30",
      activities: [
        "Published Security & Privacy Posture (public)",
        "Signed all 15 policies (CEO approval)",
        "Completed SOC 2 readiness assessment (85% ready)",
        "Committed to CSA STAR Level 1",
      ],
    },
  ];

  const learnings = [
    {
      title: "Policy Quality > Policy Speed",
      insight:
        "Built policies covering multiple frameworks (SOC 2, ISO 27001, GDPR, CCPA) from day one instead of bare-minimum for first audit.",
      icon: Target,
    },
    {
      title: "Public Transparency Builds Trust",
      insight:
        "Made Security & Privacy Posture document public. Radical transparency built more trust than hiding practices would have.",
      icon: Shield,
    },
    {
      title: '"We\'re Our Own First Customer" Works',
      insight:
        "Sales conversations shifted from skeptical to peer-to-peer. Prospects view us as partners who've been through the pain.",
      icon: TrendingUp,
    },
    {
      title: "Compliance as Growth Lever",
      insight:
        "Our compliance journey IS our marketing. Every policy we built became proof of our expertise and authenticity.",
      icon: Lightbulb,
    },
  ];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        {/* Hero */}
        <section className="py-20 px-4 sm:px-6 border-b border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="flex items-center gap-4 mb-6">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/case-studies">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <Badge className="mb-2 bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 text-xs uppercase tracking-wide">
                  {" "}
                  Real Customer Story
                </Badge>{" "}
                <h1 className="text-4xl md:text-5xl font-bold text-[#E8EEF2]">
                  {" "}
                  How We Built SOC 2-Ready Infrastructure in 30 Days
                </h1>{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              We became our own first customer—using Halogate to build Halogate's compliance
              program. Here's how we achieved 85% SOC 2 readiness before acquiring a single
              customer.
            </p>{" "}
            <div className="flex flex-wrap gap-3">
              {" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <Award className="w-3 h-3 mr-1" /> Halogate Internal
              </Badge>{" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <Calendar className="w-3 h-3 mr-1" /> January 2026
              </Badge>{" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <Target className="w-3 h-3 mr-1" /> Pre-Revenue Startup
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Key Metrics */}
        <section className="py-12 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 text-center">Key Results</h2>{" "}
            <div className="grid md:grid-cols-4 gap-4">
              {" "}
              {metrics.map((metric) => (
                <Card key={metric.label} className="bg-[#1A2332] border-[#2D3F54] text-center">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <metric.icon className="h-8 w-8 text-[#64FFDA] mx-auto mb-3" />{" "}
                    <div className="text-3xl font-bold text-[#64FFDA] mb-2">{metric.value}</div>{" "}
                    <div className="text-sm text-[#A0B1C0]">{metric.label}</div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* The Challenge */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">
              The Challenge: Practice What We Preach
            </h2>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardContent className="p-6 space-y-4">
                {" "}
                <p className="text-[#A0B1C0]">
                  {" "}
                  <strong className="text-[#E8EEF2]">January 1, 2026:</strong> Halogate had a
                  powerful product vision but faced a credibility gap. We were selling compliance
                  automation without being compliant ourselves.
                </p>{" "}
                <div className="grid md:grid-cols-3 gap-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h4 className="font-medium text-[#E8EEF2] mb-2">
                      Theoretical Conversations
                    </h4>{" "}
                    <p className="text-sm text-[#A0B1C0]">
                      {" "}
                      Sales calls focused on features, not authentic experience
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h4 className="font-medium text-[#E8EEF2] mb-2">No Proof of Concept</h4>{" "}
                    <p className="text-sm text-[#A0B1C0]">
                      {" "}
                      Zero customers meant zero validation our platform worked
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h4 className="font-medium text-[#E8EEF2] mb-2">Missing Empathy</h4>{" "}
                    <p className="text-sm text-[#A0B1C0]">
                      {" "}
                      Hard to relate without experiencing compliance pain ourselves
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-lg bg-[#64FFDA]/10 border border-[#64FFDA]/30">
                  {" "}
                  <p className="text-[#64FFDA] font-medium">
                    {" "}
                    <strong>The Decision:</strong> Become our own first customer. Build Halogate's
                    compliance program using Halogate.
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* The Solution: 4 Phases */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">
              The Solution: 30-Day Compliance Sprint
            </h2>{" "}
            <div className="space-y-4">
              {" "}
              {phases.map((phase, index) => (
                <Card key={phase.phase} className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#64FFDA]/20 border-2 border-[#64FFDA] flex items-center justify-center">
                        {" "}
                        <span className="text-[#64FFDA] font-bold">{index + 1}</span>{" "}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <Badge className="mb-2 bg-[#64FFDA]/20 text-[#64FFDA] border-[#64FFDA]/30 text-xs">
                          {" "}
                          {phase.duration}
                        </Badge>{" "}
                        <CardTitle className="text-[#E8EEF2]">{phase.title}</CardTitle>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <ul className="space-y-2">
                      {" "}
                      {phase.activities.map((activity, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[#A0B1C0]">
                          {" "}
                          <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                          <span>{activity}</span>{" "}
                        </li>
                      ))}
                    </ul>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Key Learnings */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">Key Learnings</h2>{" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              {learnings.map((learning) => (
                <Card key={learning.title} className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <learning.icon className="h-6 w-6 text-[#64FFDA] flex-shrink-0 mt-1" />{" "}
                      <div>
                        {" "}
                        <h3 className="font-semibold text-[#E8EEF2] mb-2">{learning.title}</h3>{" "}
                        <p className="text-sm text-[#A0B1C0]">{learning.insight}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Cost Comparison */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">Cost Analysis</h2>{" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-[#E8EEF2]">Traditional Approach</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Compliance consultant</span>{" "}
                    <span className="text-[#E8EEF2]">$30K-$50K</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>vCISO / fractional lead</span>{" "}
                    <span className="text-[#E8EEF2]">$5K-$10K/mo</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Policy templates</span>{" "}
                    <span className="text-[#E8EEF2]">$2K-$5K</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Gap assessment</span>{" "}
                    <span className="text-[#E8EEF2]">$5K-$10K</span>{" "}
                  </div>{" "}
                  <div className="pt-3 border-t border-[#2D3F54] flex justify-between font-bold">
                    {" "}
                    <span className="text-[#E8EEF2]">Total:</span>{" "}
                    <span className="text-red-400">$50K-$90K</span>{" "}
                  </div>{" "}
                  <div className="text-sm text-[#A0B1C0] text-center">
                    Timeline: 3-6 months
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#64FFDA]/30 border-2">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-[#64FFDA]">Halogate Approach</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Halogate platform</span>{" "}
                    <span className="text-[#64FFDA]">$0 (internal)</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Founder time (120 hours)</span>{" "}
                    <span className="text-[#64FFDA]">Opportunity cost</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>External consultants</span>{" "}
                    <span className="text-[#64FFDA]">$0</span>{" "}
                  </div>{" "}
                  <div className="flex justify-between text-[#A0B1C0]">
                    {" "}
                    <span>Policy templates</span>{" "}
                    <span className="text-[#64FFDA]">$0 (built-in)</span>{" "}
                  </div>{" "}
                  <div className="pt-3 border-t border-[#2D3F54] flex justify-between font-bold">
                    {" "}
                    <span className="text-[#E8EEF2]">Total:</span>{" "}
                    <span className="text-[#64FFDA]">$0 cash</span>{" "}
                  </div>{" "}
                  <div className="text-sm text-[#64FFDA] text-center font-medium">
                    Timeline: 30 days
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="mt-6 p-4 rounded-lg bg-[#64FFDA]/10 border border-[#64FFDA]/30 text-center">
              {" "}
              <p className="text-[#64FFDA] font-medium">
                {" "}
                <strong>Savings: $50K-$90K and 2-5 months</strong>{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* What's Next */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">Our Compliance Roadmap</h2>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-24 text-[#64FFDA] font-medium">
                      Q1 2026
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <p className="text-[#A0B1C0]">
                        {" "}
                        ✅ Complete 15-policy framework (Done: Jan 30)
                        <br /> ⏳ CSA STAR Level 1 completion (Target: Feb 28)
                        <br /> 🔜 Annual risk assessment
                        <br /> 🔜 Security awareness training program
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-24 text-[#A0B1C0] font-medium">
                      Q2 2026
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <p className="text-[#A0B1C0]">
                        {" "}
                        Independent penetration test
                        <br /> Infrastructure vulnerability scanning
                        <br /> Quarterly control testing (cycle 1)
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-24 text-[#A0B1C0] font-medium">
                      Q3 2026
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <p className="text-[#A0B1C0]">
                        {" "}
                        <strong className="text-[#64FFDA]">SOC 2 Type I audit</strong>
                        <br /> Public announcement of certification
                        <br /> Audit experience case study
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-24 text-[#A0B1C0] font-medium">2027</div>{" "}
                    <div className="flex-1">
                      {" "}
                      <p className="text-[#A0B1C0]">
                        {" "}
                        SOC 2 Type II audit (Q1)
                        <br /> ISO 27001 certification (Q2)
                        <br /> CSA STAR Level 2 attestation (Q3)
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* CTA */}
        <section className="py-16 px-4 sm:px-6 border-t border-[#2D3F54] bg-gradient-to-b from-transparent to-[#1A2332]/30">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4">
              {" "}
              Want to Replicate Our Success?
            </h2>{" "}
            <p className="text-lg text-[#A0B1C0] mb-8">
              {" "}
              See how Halogate can help you achieve SOC 2 readiness in weeks, not months.
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {" "}
              <Button
                asChild
                size="lg"
                className="bg-[#64FFDA] text-[#0d1117] hover:bg-[#64FFDA]/90"
              >
                <Link href="/request-demo">
                  {" "}
                  Request a Demo
                  <ExternalLink className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-[#64FFDA]/30 text-[#64FFDA] hover:bg-[#64FFDA]/10"
              >
                <Link href="/trust">
                  {" "}
                  View Our Trust Center
                  <Shield className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-[#A0B1C0]">
              {" "}
              <Link href="/security-posture" className="hover:text-[#64FFDA] transition-colors">
                {" "}
                <BookOpen className="inline h-4 w-4 mr-1" /> Security Posture
              </Link>{" "}
              <Link href="/subprocessors" className="hover:text-[#64FFDA] transition-colors">
                {" "}
                <FileText className="inline h-4 w-4 mr-1" /> Subprocessors
              </Link>{" "}
              <Link href="/sla" className="hover:text-[#64FFDA] transition-colors">
                {" "}
                <Award className="inline h-4 w-4 mr-1" /> SLA
              </Link>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
