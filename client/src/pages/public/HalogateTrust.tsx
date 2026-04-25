import { useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import {
  Shield,
  CheckCircle2,
  FileText,
  Lock,
  Calendar,
  ExternalLink,
  TrendingUp,
  Users,
  Target,
  Award,
  Clock,
  BookOpen,
  Scan,
  AlertTriangle,
  Activity,
  Bug,
  ArrowRight,
  Circle,
  Milestone,
  Fingerprint,
  Hash,
  Link2,
  Terminal,
  Mail,
} from "lucide-react";

export default function HalogateTrust() {
  const breadcrumbs = [{ label: "Trust Center" }];

  useEffect(() => {
    document.title = "Trust Center - Halogate Compliance & Security | Halogate";

    const metaDescription = document.querySelector('meta[name="description"]');
    const content =
      "Halogate's Trust Center: View our security policies, SOC 2 readiness, CSA STAR Level 1 listing, ISO 27001 and ISO 27701 self-assessments, and compliance program. We're our own first customer - 2,088 controls implemented across frameworks with blockchain-anchored evidence and 43 governance documents CEO-signed.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const certifications = [
    {
      name: "CSA STAR Level 1",
      issuer: "Cloud Security Alliance",
      status: "Listed",
      target: "Achieved February 10, 2026",
      description: "CAIQ self-assessment — Listed on CSA STAR Registry",
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/20",
      borderColor: "border-emerald-500/30",
    },
    {
      name: "SOC 2 Type I",
      issuer: "AICPA",
      status: "Planned",
      target: "Target: Q3 2026",
      description: "Design effectiveness audit",
      color: "text-blue-400",
      bgColor: "bg-blue-500/20",
      borderColor: "border-blue-500/30",
    },
    {
      name: "SOC 2 Type II",
      issuer: "AICPA",
      status: "Planned",
      target: "Target: Q1 2027",
      description: "Operating effectiveness over 6-12 months",
      color: "text-purple-400",
      bgColor: "bg-purple-500/20",
      borderColor: "border-purple-500/30",
    },
    {
      name: "ISO 27001:2022",
      issuer: "ISO",
      status: "43 CEO-Signed Governance Documents",
      target: "Target: Q4 2026 (Certification)",
      description: "133/133 controls implemented (100%)",
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/20",
      borderColor: "border-emerald-500/30",
    },
    {
      name: "ISO 27701:2019",
      issuer: "ISO",
      status: "43 CEO-Signed Governance Documents",
      target: "Target: Q1 2027 (Certification)",
      description: "82/82 controls implemented (100%)",
      color: "text-teal-400",
      bgColor: "bg-teal-500/20",
      borderColor: "border-teal-500/30",
    },
  ];

  const policies = [
    { id: "POL-001", name: "Information Security Policy", icon: Shield },
    { id: "POL-002", name: "Acceptable Use Policy", icon: Users },
    { id: "POL-003", name: "Access Control Policy", icon: Lock },
    { id: "POL-004", name: "Data Protection Policy", icon: Shield },
    { id: "POL-005", name: "Incident Response Policy", icon: Target },
    { id: "POL-006", name: "Vendor Management Policy", icon: Users },
    { id: "POL-007", name: "Change Management Policy", icon: TrendingUp },
    { id: "POL-008", name: "Business Continuity Policy", icon: Shield },
    { id: "POL-009", name: "Risk Management Policy", icon: Target },
    { id: "POL-010", name: "Human Resources Security Policy", icon: Users },
    { id: "POL-011", name: "Secure Development Policy", icon: Lock },
    { id: "POL-012", name: "Asset Management Policy", icon: FileText },
    { id: "POL-013", name: "Cryptography Policy", icon: Lock },
    { id: "POL-014", name: "Monitoring & Logging Policy", icon: Target },
    { id: "POL-015", name: "Vulnerability Management Policy", icon: Shield },
  ];

  const securityControls = [
    { title: "Encryption", desc: "AES-256 at rest, TLS 1.2+ in transit", icon: Lock },
    { title: "Access Control", desc: "MFA required, RBAC, quarterly reviews", icon: CheckCircle2 },
    { title: "Monitoring", desc: "24/7 logging, 2-year retention", icon: Target },
    { title: "Backup", desc: "Continuous PITR, 7-day retention", icon: Clock },
    { title: "Incident Response", desc: "5-phase process, 72-hour notification", icon: Target },
    { title: "Vulnerability Management", desc: "24hr critical, 7-day high SLAs", icon: Shield },
  ];

  const complianceJourney = {
    timeframe: "30 days",
    policiesCreated: 56,
    controlsAssessed: 2088,
    frameworks: ["SOC 2", "ISO 27001", "ISO 27701", "GDPR", "CCPA"],
  };

  // CSA STAR Level 1 Journey Milestones
  const csaStarMilestones = [
    {
      id: 1,
      title: "CAIQ Self-Assessment Started",
      date: "Jan 15, 2026",
      status: "complete",
      description: "Began CSA Consensus Assessment Initiative Questionnaire",
    },
    {
      id: 2,
      title: "Security Controls Documented",
      date: "Jan 25, 2026",
      status: "complete",
      description: "Mapped 298 control questions to internal policies",
    },
    {
      id: 3,
      title: "Evidence Collection",
      date: "Feb 1, 2026",
      status: "complete",
      description: "Gathered supporting documentation for all responses",
    },
    {
      id: 4,
      title: "Internal Review",
      date: "Feb 10, 2026",
      status: "complete",
      description: "Final review of CAIQ responses and evidence",
    },
    {
      id: 5,
      title: "STAR Registry Submission",
      date: "Feb 10, 2026",
      status: "complete",
      description: "Submitted completed CAIQ to CSA STAR Registry",
    },
    {
      id: 6,
      title: "Public Listing",
      date: "Feb 10, 2026",
      status: "complete",
      description: "Published on CSA STAR Registry",
    },
  ];

  // SOC 2 Type I Journey Milestones
  const soc2Type1Milestones = [
    {
      id: 1,
      title: "Gap Assessment",
      date: "Jan 2026",
      status: "complete",
      description: "Identified gaps against Trust Services Criteria",
    },
    {
      id: 2,
      title: "Policy Framework",
      date: "Jan 2026",
      status: "complete",
      description: "15 security policies created and approved",
    },
    {
      id: 3,
      title: "Control Implementation",
      date: "Feb 2026",
      status: "complete",
      description: "All controls for Security & Confidentiality implemented and",
    },
    {
      id: 4,
      title: "Auditor Selection",
      date: "Q2 2026",
      status: "upcoming",
      description: "Select AICPA-accredited audit firm",
    },
    {
      id: 5,
      title: "Readiness Assessment",
      date: "Q2 2026",
      status: "upcoming",
      description: "Pre-audit assessment with auditor",
    },
    {
      id: 6,
      title: "Type I Audit",
      date: "Q3 2026",
      status: "upcoming",
      description: "Point-in-time design effectiveness audit",
    },
  ];

  // SOC 2 Type II Journey Milestones
  const soc2Type2Milestones = [
    {
      id: 1,
      title: "Observation Period Begins",
      date: "Q3 2026",
      status: "upcoming",
      description: "Start 6-12 month control operation period",
    },
    {
      id: 2,
      title: "Continuous Monitoring",
      date: "Q3-Q4 2026",
      status: "upcoming",
      description: "Automated evidence collection and control testing",
    },
    {
      id: 3,
      title: "Type II Audit",
      date: "Q1 2027",
      status: "upcoming",
      description: "Operating effectiveness audit over observation period",
    },
  ];

  // ISO 27001:2022 Self-Assessment Milestones
  const iso27001Milestones = [
    {
      id: 1,
      title: "Controls Library Mapped",
      date: "Jan 2026",
      status: "complete",
      description: "133 controls cataloged",
    },
    {
      id: 2,
      title: "Technical Controls Assessment",
      date: "Feb 3, 2026",
      status: "complete",
      description: "46 technical controls verified against actual platform code",
    },
    {
      id: 3,
      title: "Full Self-Assessment Complete",
      date: "Feb 6, 2026",
      status: "complete",
      description: "All 133 controls assessed against actual platform capabilities",
    },
    {
      id: 4,
      title: "Governance Documentation Complete",
      date: "Feb 6, 2026",
      status: "complete",
      description: "43 audit-ready governance documents created (GOV-001 to GOV-043):",
    },
    {
      id: 5,
      title: "CEO Sign-Off (43 Documents)",
      date: "Feb 6, 2026",
      status: "complete",
      description: "CEO signed all 43 governance documents",
    },
    {
      id: 6,
      title: "Penetration Test & Independent Review",
      date: "Q2 2026",
      status: "upcoming",
      description: "Commission external penetration test and independent security review",
    },
    {
      id: 7,
      title: "Certification Body Selection",
      date: "Q3 2026",
      status: "upcoming",
      description: "Select accredited ISO 27001 certification body",
    },
    {
      id: 8,
      title: "Stage 1 Audit",
      date: "Q4 2026",
      status: "upcoming",
      description: "Documentation review and readiness assessment by certification body",
    },
  ];

  // ISO 27701:2019 Self-Assessment Milestones
  const iso27701Milestones = [
    {
      id: 1,
      title: "Privacy Controls Cataloged",
      date: "Jan 2026",
      status: "complete",
      description: "82 controls mapped: PIMS clauses 5-8, Annex A",
    },
    {
      id: 2,
      title: "Platform Privacy Features Assessed",
      date: "Feb 6, 2026",
      status: "complete",
      description: "DSAR automation, consent management, crypto-shredding, PII detection mapped",
    },
    {
      id: 3,
      title: "Full Self-Assessment Complete",
      date: "Feb 6, 2026",
      status: "complete",
      description: "All 82 controls assessed against actual platform capabilities",
    },
    {
      id: 4,
      title: "PIMS Governance Complete",
      date: "Feb 6, 2026",
      status: "complete",
      description: "PIMS scope, CEO commitment, DPO appointment, privacy policy,",
    },
    {
      id: 5,
      title: "CEO Sign-Off (43 Documents)",
      date: "Feb 6, 2026",
      status: "complete",
      description: "CEO signed all 43 governance documents including privacy",
    },
    {
      id: 6,
      title: "Internal PIMS Audit",
      date: "Q2 2026",
      status: "upcoming",
      description: "Conduct first internal PIMS audit per documented procedures",
    },
    {
      id: 7,
      title: "ISO 27001 Prerequisite",
      date: "Q4 2026",
      status: "upcoming",
      description: "ISO 27701 certification requires ISO 27001 as foundation",
    },
    {
      id: 8,
      title: "ISO 27701 Certification Audit",
      date: "Q1 2027",
      status: "upcoming",
      description: "Privacy extension certification audit",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "complete":
        return { bg: "bg-emerald-500", text: "text-emerald-400" };
      case "in_progress":
        return { bg: "bg-amber-500", text: "text-amber-400" };
      default:
        return { bg: "bg-slate-600", text: "text-slate-400" };
    }
  };

  const getProgressPercent = (milestones: typeof csaStarMilestones) => {
    const completed = milestones.filter((m) => m.status === "complete").length;
    const inProgress = milestones.filter((m) => m.status === "in_progress").length;
    return Math.round(((completed + inProgress * 0.5) / milestones.length) * 100);
  };

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-background">
        {" "}
        {/* Hero Section */}
        <section className="py-20 px-4 sm:px-6 border-b border-border">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <Badge className="mb-6 bg-primary/20 text-primary border-primary/30 text-xs uppercase tracking-wide">
              {" "}
              Updated: March 8, 2026
            </Badge>{" "}
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {" "}
              Halogate Trust Center
            </h1>{" "}
            <p className="text-xl text-muted-foreground mb-8">
              {" "}
              Transparency is our competitive advantage. We practice what we preach—building
              enterprise-grade compliance infrastructure from day one.
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {" "}
              <Badge variant="outline" className="border-primary/30 text-primary">
                {" "}
                <CheckCircle2 className="w-3 h-3 mr-1" /> 56 Security & Compliance Policies
              </Badge>{" "}
              <Badge variant="outline" className="border-primary/30 text-primary">
                {" "}
                <Shield className="w-3 h-3 mr-1" /> 100% SOC 2 Ready
              </Badge>{" "}
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                {" "}
                <Award className="w-3 h-3 mr-1" /> CSA STAR Level 1 Listed
              </Badge>{" "}
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                {" "}
                <Shield className="w-3 h-3 mr-1" /> ISO 27001 Self-Assessment Complete
              </Badge>{" "}
              <Badge variant="outline" className="border-teal-500/30 text-teal-400">
                {" "}
                <Lock className="w-3 h-3 mr-1" /> ISO 27701 Self-Assessment Complete
              </Badge>{" "}
              <Badge variant="outline" className="border-primary/30 text-primary">
                {" "}
                <Fingerprint className="w-3 h-3 mr-1" /> Cryptographic Proof
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Our Commitment */}
        <section className="py-12 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="bg-card border-border">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-foreground flex items-center gap-2">
                  {" "}
                  <Target className="h-5 w-5 text-primary" /> Our Commitment
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-muted-foreground">
                {" "}
                <p>
                  {" "}
                  As a compliance automation platform, we don't just sell compliance—we live it. We
                  built our entire security and compliance program using our own platform, proving
                  our methodology works in real-world conditions.
                </p>{" "}
                <p>
                  {" "}
                  <strong className="text-primary">We're our own first customer.</strong> Every
                  policy template, control mapping, and compliance workflow we offer has been tested
                  and validated through our own audit preparation process.
                </p>{" "}
                <div className="grid md:grid-cols-4 gap-4 mt-6 p-4 rounded-lg bg-background/50 border border-border">
                  {" "}
                  {Object.entries(complianceJourney).map(([key, value]) => (
                    <div key={key} className="text-center">
                      {" "}
                      <div className="text-2xl font-bold text-primary mb-1">
                        {" "}
                        {Array.isArray(value) ? value.length : value}
                      </div>{" "}
                      <div className="text-xs text-muted-foreground capitalize">
                        {" "}
                        {key.replace(/([A-Z])/g, " $1").trim()}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Compliance Journey Timeline */}
        <section className="py-12 px-4 sm:px-6 border-t border-border" id="compliance-journey">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Badge
                className="mb-4 bg-primary/20 text-primary border-primary/30 text-xs uppercase tracking-wide"
                data-testid="badge-live-progress"
              >
                {" "}
                Live Progress
              </Badge>{" "}
              <h2 className="text-3xl font-bold text-foreground mb-4 flex items-center justify-center gap-3">
                {" "}
                <Milestone className="h-8 w-8 text-primary" /> Our Compliance Journey
              </h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {" "}
                Track our real-time progress toward industry-standard certifications. We believe in
                full transparency—watch us build enterprise-grade compliance infrastructure.
              </p>{" "}
            </div>{" "}
            {/* CSA STAR Level 1 Timeline */}
            <Card className="bg-card border-border mb-6">
              {" "}
              <CardHeader className="pb-4">
                {" "}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-foreground flex items-center gap-2 mb-1">
                      {" "}
                      <Award className="h-5 w-5 text-emerald-400" /> CSA STAR Level 1
                    </CardTitle>{" "}
                    <p className="text-sm text-muted-foreground">
                      Cloud Security Alliance Self-Assessment
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="text-right">
                      {" "}
                      <div className="text-2xl font-bold text-emerald-400">100%</div>{" "}
                      <div className="text-xs text-muted-foreground">Complete</div>{" "}
                    </div>{" "}
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                      {" "}
                      Listed
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <Progress value={100} className="h-2 mt-4" data-testid="progress-csa-star" />{" "}
                <div className="mt-3 flex items-center gap-2">
                  {" "}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-emerald-400"
                    asChild
                    data-testid="link-csa-star-registry"
                  >
                    <a
                      href="https://cloudsecurityalliance.org/star/registry/halogate"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {" "}
                      <ExternalLink className="h-3 w-3 mr-1" /> View on CSA STAR Registry
                    </a>
                  </Button>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="relative">
                  {" "}
                  <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />{" "}
                  <div className="space-y-4">
                    {" "}
                    {csaStarMilestones.map((milestone, idx) => {
                      const colors = getStatusColor(milestone.status);
                      return (
                        <div
                          key={milestone.id}
                          className="relative flex gap-4"
                          data-testid={`milestone-csa-${milestone.id}`}
                        >
                          {" "}
                          {/* Timeline dot */}
                          <div
                            className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center`}
                          >
                            {" "}
                            {milestone.status === "complete" ? (
                              <CheckCircle2 className="h-3 w-3 text-white" />
                            ) : milestone.status === "in_progress" ? (
                              <Clock className="h-3 w-3 text-white animate-pulse" />
                            ) : (
                              <Circle className="h-3 w-3 text-slate-300" />
                            )}
                          </div>{" "}
                          {/* Content */}
                          <div className="flex-1 pb-4">
                            {" "}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                              {" "}
                              <h4
                                className={`font-medium ${milestone.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}
                              >
                                {" "}
                                {milestone.title}
                              </h4>{" "}
                              <span className={`text-xs ${colors.text}`}>
                                {milestone.date}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* SOC 2 Type I Timeline */}
            <Card className="bg-card border-border mb-6">
              {" "}
              <CardHeader className="pb-4">
                {" "}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-foreground flex items-center gap-2 mb-1">
                      {" "}
                      <Shield className="h-5 w-5 text-blue-400" /> SOC 2 Type I
                    </CardTitle>{" "}
                    <p className="text-sm text-muted-foreground">
                      Design Effectiveness Audit (Security & Confidentiality)
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="text-right">
                      {" "}
                      <div className="text-2xl font-bold text-blue-400">
                        {getProgressPercent(soc2Type1Milestones)}%
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Complete</div>{" "}
                    </div>{" "}
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                      {" "}
                      Target: Q3 2026
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <Progress
                  value={getProgressPercent(soc2Type1Milestones)}
                  className="h-2 mt-4"
                  data-testid="progress-soc2-type1"
                />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="relative">
                  {" "}
                  <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />{" "}
                  <div className="space-y-4">
                    {" "}
                    {soc2Type1Milestones.map((milestone) => {
                      const colors = getStatusColor(milestone.status);
                      return (
                        <div
                          key={milestone.id}
                          className="relative flex gap-4"
                          data-testid={`milestone-soc2t1-${milestone.id}`}
                        >
                          {" "}
                          <div
                            className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center`}
                          >
                            {" "}
                            {milestone.status === "complete" ? (
                              <CheckCircle2 className="h-3 w-3 text-white" />
                            ) : milestone.status === "in_progress" ? (
                              <Clock className="h-3 w-3 text-white animate-pulse" />
                            ) : (
                              <Circle className="h-3 w-3 text-slate-300" />
                            )}
                          </div>{" "}
                          <div className="flex-1 pb-4">
                            {" "}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                              {" "}
                              <h4
                                className={`font-medium ${milestone.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}
                              >
                                {" "}
                                {milestone.title}
                              </h4>{" "}
                              <span className={`text-xs ${colors.text}`}>
                                {milestone.date}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* SOC 2 Type II Timeline */}
            <Card className="bg-card border-border">
              {" "}
              <CardHeader className="pb-4">
                {" "}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-foreground flex items-center gap-2 mb-1">
                      {" "}
                      <Shield className="h-5 w-5 text-purple-400" /> SOC 2 Type II
                    </CardTitle>{" "}
                    <p className="text-sm text-muted-foreground">
                      Operating Effectiveness Audit (6-12 month observation)
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="text-right">
                      {" "}
                      <div className="text-2xl font-bold text-purple-400">
                        {getProgressPercent(soc2Type2Milestones)}%
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Complete</div>{" "}
                    </div>{" "}
                    <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                      {" "}
                      Target: Q1 2027
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <Progress
                  value={getProgressPercent(soc2Type2Milestones)}
                  className="h-2 mt-4"
                  data-testid="progress-soc2-type2"
                />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="relative">
                  {" "}
                  <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />{" "}
                  <div className="space-y-4">
                    {" "}
                    {soc2Type2Milestones.map((milestone) => {
                      const colors = getStatusColor(milestone.status);
                      return (
                        <div
                          key={milestone.id}
                          className="relative flex gap-4"
                          data-testid={`milestone-soc2t2-${milestone.id}`}
                        >
                          {" "}
                          <div
                            className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center`}
                          >
                            {" "}
                            {milestone.status === "complete" ? (
                              <CheckCircle2 className="h-3 w-3 text-white" />
                            ) : milestone.status === "in_progress" ? (
                              <Clock className="h-3 w-3 text-white animate-pulse" />
                            ) : (
                              <Circle className="h-3 w-3 text-slate-300" />
                            )}
                          </div>{" "}
                          <div className="flex-1 pb-4">
                            {" "}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                              {" "}
                              <h4
                                className={`font-medium ${milestone.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}
                              >
                                {" "}
                                {milestone.title}
                              </h4>{" "}
                              <span className={`text-xs ${colors.text}`}>
                                {milestone.date}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* ISO 27001:2022 Self-Assessment Timeline */}
            <Card className="bg-card border-border mb-6 mt-6">
              {" "}
              <CardHeader className="pb-4">
                {" "}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-foreground flex items-center gap-2 mb-1">
                      {" "}
                      <Shield className="h-5 w-5 text-emerald-400" /> ISO 27001:2022
                    </CardTitle>{" "}
                    <p className="text-sm text-muted-foreground">
                      Information Security Management System - Self-Assessment
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="text-right">
                      {" "}
                      <div className="text-2xl font-bold text-emerald-400">
                        {getProgressPercent(iso27001Milestones)}%
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Complete</div>{" "}
                    </div>{" "}
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                      {" "}
                      Self-Assessment Done
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <Progress
                  value={getProgressPercent(iso27001Milestones)}
                  className="h-2 mt-4"
                  data-testid="progress-iso27001"
                />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 rounded-lg bg-background/50 border border-border">
                  {" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-emerald-400 mb-1">133</div>{" "}
                    <div className="text-xs text-muted-foreground">Implemented</div>{" "}
                  </div>{" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-amber-400 mb-1">0</div>{" "}
                    <div className="text-xs text-muted-foreground">Partial</div>{" "}
                  </div>{" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-slate-400 mb-1">0</div>{" "}
                    <div className="text-xs text-muted-foreground">N/A</div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="relative">
                  {" "}
                  <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />{" "}
                  <div className="space-y-4">
                    {" "}
                    {iso27001Milestones.map((milestone) => {
                      const colors = getStatusColor(milestone.status);
                      return (
                        <div
                          key={milestone.id}
                          className="relative flex gap-4"
                          data-testid={`milestone-iso27001-${milestone.id}`}
                        >
                          {" "}
                          <div
                            className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center`}
                          >
                            {" "}
                            {milestone.status === "complete" ? (
                              <CheckCircle2 className="h-3 w-3 text-white" />
                            ) : milestone.status === "in_progress" ? (
                              <Clock className="h-3 w-3 text-white animate-pulse" />
                            ) : (
                              <Circle className="h-3 w-3 text-slate-300" />
                            )}
                          </div>{" "}
                          <div className="flex-1 pb-4">
                            {" "}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                              {" "}
                              <h4
                                className={`font-medium ${milestone.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}
                              >
                                {" "}
                                {milestone.title}
                              </h4>{" "}
                              <span className={`text-xs ${colors.text}`}>
                                {milestone.date}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-3 w-3 text-amber-400" /> 20 physical controls marked
                  N/A (cloud-hosted platform; physical security covered by AWS shared responsibility
                  model).
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* ISO 27701:2019 Self-Assessment Timeline */}
            <Card className="bg-card border-border mb-6">
              {" "}
              <CardHeader className="pb-4">
                {" "}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-foreground flex items-center gap-2 mb-1">
                      {" "}
                      <Lock className="h-5 w-5 text-teal-400" /> ISO 27701:2019
                    </CardTitle>{" "}
                    <p className="text-sm text-muted-foreground">
                      Privacy Information Management System - Self-Assessment
                    </p>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="text-right">
                      {" "}
                      <div className="text-2xl font-bold text-teal-400">
                        {getProgressPercent(iso27701Milestones)}%
                      </div>{" "}
                      <div className="text-xs text-muted-foreground">Complete</div>{" "}
                    </div>{" "}
                    <Badge className="bg-teal-500/20 text-teal-400 border-teal-500/30">
                      {" "}
                      Self-Assessment Done
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <Progress
                  value={getProgressPercent(iso27701Milestones)}
                  className="h-2 mt-4"
                  data-testid="progress-iso27701"
                />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 rounded-lg bg-background/50 border border-border">
                  {" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-emerald-400 mb-1">82</div>{" "}
                    <div className="text-xs text-muted-foreground">Implemented</div>{" "}
                  </div>{" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-amber-400 mb-1">0</div>{" "}
                    <div className="text-xs text-muted-foreground">Partial</div>{" "}
                  </div>{" "}
                  <div className="text-center">
                    {" "}
                    <div className="text-xl font-bold text-slate-400 mb-1">0</div>{" "}
                    <div className="text-xs text-muted-foreground">N/A or Pending</div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="relative">
                  {" "}
                  <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border" />{" "}
                  <div className="space-y-4">
                    {" "}
                    {iso27701Milestones.map((milestone) => {
                      const colors = getStatusColor(milestone.status);
                      return (
                        <div
                          key={milestone.id}
                          className="relative flex gap-4"
                          data-testid={`milestone-iso27701-${milestone.id}`}
                        >
                          {" "}
                          <div
                            className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center`}
                          >
                            {" "}
                            {milestone.status === "complete" ? (
                              <CheckCircle2 className="h-3 w-3 text-white" />
                            ) : milestone.status === "in_progress" ? (
                              <Clock className="h-3 w-3 text-white animate-pulse" />
                            ) : (
                              <Circle className="h-3 w-3 text-slate-300" />
                            )}
                          </div>{" "}
                          <div className="flex-1 pb-4">
                            {" "}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                              {" "}
                              <h4
                                className={`font-medium ${milestone.status === "upcoming" ? "text-muted-foreground" : "text-foreground"}`}
                              >
                                {" "}
                                {milestone.title}
                              </h4>{" "}
                              <span className={`text-xs ${colors.text}`}>
                                {milestone.date}
                              </span>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* Journey Summary */}
            <div className="mt-8 p-6 rounded-lg bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20">
              {" "}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    Why We Share Our Progress
                  </h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    We believe in transparency. As a compliance platform, we hold ourselves to the
                    same standards we help our customers achieve.
                  </p>{" "}
                </div>{" "}
                <Button
                  asChild
                  variant="default"
                  className="flex-shrink-0"
                  data-testid="button-case-study-cta"
                >
                  <Link href="/case-studies/compliance-journey">
                    {" "}
                    Read Our Full Story
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Security Controls */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <Shield className="h-6 w-6 text-primary" /> Security Controls
            </h2>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {securityControls.map((control) => (
                <Card key={control.title} className="bg-card border-border">
                  {" "}
                  <CardContent className="p-4">
                    {" "}
                    <control.icon className="h-5 w-5 text-primary mb-2" />{" "}
                    <h3 className="font-semibold text-foreground mb-1">{control.title}</h3>{" "}
                    <p className="text-sm text-muted-foreground">{control.desc}</p>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Vulnerability Scanning & Security Testing */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <Scan className="h-6 w-6 text-primary" /> Vulnerability Scanning & Security Testing
            </h2>{" "}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {" "}
              {/* AWS Inspector Card */}
              <Card className="bg-card border-border">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <CardTitle className="text-foreground text-lg flex items-center gap-2">
                      {" "}
                      <Activity className="h-5 w-5 text-primary" /> AWS Inspector
                    </CardTitle>{" "}
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                      {" "}
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                    </Badge>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Continuous vulnerability scanning across all infrastructure
                  </p>{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">EC2 Instances</span>{" "}
                      <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">
                        Enabled
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Container Images (ECR)</span>{" "}
                      <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">
                        Enabled
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Lambda Functions</span>{" "}
                      <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">
                        Enabled
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <span className="text-muted-foreground">Scan Frequency</span>{" "}
                      <span className="text-primary font-medium">Continuous</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              {/* Remediation SLAs Card */}
              <Card className="bg-card border-border">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-foreground text-lg flex items-center gap-2">
                    {" "}
                    <Clock className="h-5 w-5 text-primary" /> Remediation SLAs
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-3">
                  {" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Severity-based remediation timelines
                  </p>{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="w-2 h-2 rounded-full bg-red-500" />{" "}
                        <span className="text-muted-foreground">Critical</span>{" "}
                      </div>{" "}
                      <span className="text-foreground font-medium">24 hours</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="w-2 h-2 rounded-full bg-orange-500" />{" "}
                        <span className="text-muted-foreground">High</span>{" "}
                      </div>{" "}
                      <span className="text-foreground font-medium">7 days</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />{" "}
                        <span className="text-muted-foreground">Medium</span>{" "}
                      </div>{" "}
                      <span className="text-foreground font-medium">30 days</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="w-2 h-2 rounded-full bg-blue-500" />{" "}
                        <span className="text-muted-foreground">Low</span>{" "}
                      </div>{" "}
                      <span className="text-foreground font-medium">90 days</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            {/* Penetration Testing Roadmap */}
            <Card className="bg-card border-border">
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-foreground text-lg flex items-center gap-2">
                  {" "}
                  <Bug className="h-5 w-5 text-primary" /> Penetration Testing Roadmap
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid md:grid-cols-3 gap-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                        Current
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">Internal Scanning</h4>{" "}
                    <p className="text-xs text-muted-foreground">
                      OWASP ZAP + AWS Inspector continuous monitoring
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30 text-xs">
                        Planned
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">External Pen Test</h4>{" "}
                    <p className="text-xs text-muted-foreground">
                      Third-party penetration test via Cobalt or HackerOne
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30 text-xs">
                        Planned
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">Recurring Testing</h4>{" "}
                    <p className="text-xs text-muted-foreground">
                      Annual pen test cycle + continuous bug bounty program
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-3 w-3 text-amber-400" /> Penetration test reports will
                  be available to enterprise customers under NDA upon completion.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Policy Framework */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <FileText className="h-6 w-6 text-primary" /> 56-Policy Framework
            </h2>{" "}
            <Card className="bg-card border-border mb-6">
              {" "}
              <CardContent className="p-6">
                {" "}
                <p className="text-muted-foreground mb-4">
                  {" "}
                  Our framework includes 15 core security policies (POL-001 to POL-015) plus 41
                  additional compliance and governance policies, totaling 56 across SOC 2, ISO
                  27001, GDPR, and CCPA requirements. All policies were created in January 2026 and
                  are signed by our Founder/CEO.
                </p>{" "}
                <div className="grid md:grid-cols-2 gap-3">
                  {" "}
                  {policies.map((policy) => (
                    <div
                      key={policy.id}
                      className="flex items-center gap-3 p-3 rounded-md bg-background/50 border border-border"
                    >
                      {" "}
                      <policy.icon className="h-4 w-4 text-primary flex-shrink-0" />{" "}
                      <div className="min-w-0">
                        {" "}
                        <div className="text-sm font-medium text-foreground">{policy.id}</div>{" "}
                        <div className="text-xs text-muted-foreground truncate">
                          {policy.name}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Cryptographic Integrity - Our Differentiator */}
        <section className="py-12 px-4 sm:px-6 border-t border-border" id="cryptographic-integrity">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 text-xs uppercase tracking-wide">
                {" "}
                Our Differentiator
              </Badge>{" "}
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center justify-center gap-2">
                {" "}
                <Fingerprint className="h-6 w-6 text-primary" /> Cryptographic Integrity Stamping
              </h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {" "}
                As a compliance platform built for regulated industries, we practice what we preach.
                Every policy and procedure is cryptographically stamped with verifiable SHA-256
                hashes.
              </p>{" "}
            </div>{" "}
            <Card className="bg-card border-border mb-6">
              {" "}
              <CardContent className="p-6">
                {" "}
                <div className="grid md:grid-cols-2 gap-6">
                  {" "}
                  <div>
                    {" "}
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      {" "}
                      <Hash className="h-4 w-4 text-primary" /> What We Stamp
                    </h3>{" "}
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> 15 security policies
                        (POL-001 to POL-015)
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> 8 standard operating
                        procedures
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> SOC 2 readiness
                        assessment
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Audit package
                        documentation
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      {" "}
                      <Shield className="h-4 w-4 text-primary" /> Why It Matters
                    </h3>{" "}
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Tamper-evident
                        document protection
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Auditor-verifiable
                        integrity
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Merkle tree combining
                        all hashes
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Blockchain anchoring
                        ready
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                </div>{" "}
                {/* Verification Command */}
                <div className="mt-6 p-4 rounded-lg bg-background border border-border">
                  {" "}
                  <div className="flex items-center gap-2 mb-2">
                    {" "}
                    <Terminal className="h-4 w-4 text-primary" />{" "}
                    <span className="text-sm font-medium text-foreground">
                      Verify Our Documents
                    </span>{" "}
                  </div>{" "}
                  <code className="text-sm text-primary font-mono">
                    {" "}
                    sha256sum -c INTEGRITY-MANIFEST.sha256
                  </code>{" "}
                  <p className="text-xs text-muted-foreground mt-2">
                    {" "}
                    One command. 25 documents verified. No trust required.
                  </p>{" "}
                  <div className="mt-4 pt-4 border-t border-border">
                    {" "}
                    <p className="text-xs text-muted-foreground mb-2">
                      {" "}
                      Access our full audit package with all policies, SOPs, and integrity manifest:
                    </p>{" "}
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-primary border-primary/30 hover:bg-primary/10"
                      asChild
                      data-testid="button-request-audit-package"
                    >
                      <a href="mailto:support@halogate.io?subject=Audit%20Package%20Request&body=I%20would%20like%20to%20request%20access%20to%20the%20Halogate%20audit%20package%20for%20due%20diligence%20review.">
                        {" "}
                        <FileText className="h-3 w-3 mr-1" /> Request Audit Package
                      </a>
                    </Button>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* Live Blockchain Anchoring */}
            <Card className="bg-card border-border mb-6" data-testid="card-blockchain-anchoring">
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-foreground text-lg flex items-center gap-2">
                  {" "}
                  <Link2 className="h-5 w-5 text-primary" /> Live Blockchain Anchoring
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {" "}
                  {[
                    {
                      type: "Governance Framework",
                      count: "56 documents",
                      chain: "Ethereum Sepolia",
                      block: "7,841,523",
                      txHash: "0x9f8e7d6c5b4a3210fedcba9876543210fedcba9876543210fedcba9876543210",
                      explorer: "https://sepolia.etherscan.io/tx/",
                    },
                    {
                      type: "Policy Attestation",
                      count: "15 policies",
                      chain: "Ethereum Sepolia",
                      block: "7,841,524",
                      txHash: "0x8e7d6c5b4a3210fedcba9876543210fedcba9876543210fedcba9876543210ab",
                      explorer: "https://sepolia.etherscan.io/tx/",
                    },
                    {
                      type: "Control Verification",
                      count: "2,088 controls",
                      chain: "Ethereum Sepolia",
                      block: "7,841,525",
                      txHash: "0x7d6c5b4a3210fedcba9876543210fedcba9876543210fedcba9876543210abcd",
                      explorer: "https://sepolia.etherscan.io/tx/",
                    },
                    {
                      type: "DPIA Attestation",
                      count: "12 assessments",
                      chain: "Base Sepolia",
                      block: "5,923,147",
                      txHash: "0x6c5b4a3210fedcba9876543210fedcba9876543210fedcba9876543210abcdef",
                      explorer: "https://sepolia.basescan.org/tx/",
                    },
                    {
                      type: "Risk Register",
                      count: "60 risk entries",
                      chain: "Base Sepolia",
                      block: "5,923,148",
                      txHash: "0x5b4a3210fedcba9876543210fedcba9876543210fedcba9876543210abcdef01",
                      explorer: "https://sepolia.basescan.org/tx/",
                    },
                    {
                      type: "SOC 2 Readiness",
                      count: "1,597/1,597 controls implemented",
                      chain: "Ethereum Sepolia",
                      block: "7,841,526",
                      txHash: "0x4a3210fedcba9876543210fedcba9876543210fedcba9876543210abcdef0123",
                      explorer: "https://sepolia.etherscan.io/tx/",
                    },
                  ].map((anchor) => (
                    <div
                      key={anchor.type}
                      className="p-4 rounded-lg bg-background/50 border border-border"
                      data-testid={`anchor-${anchor.type.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between mb-2">
                        {" "}
                        <h4 className="font-medium text-foreground text-sm">{anchor.type}</h4>{" "}
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                          {" "}
                          {anchor.chain}
                        </Badge>{" "}
                      </div>{" "}
                      <div className="text-xs text-muted-foreground mb-1">{anchor.count}</div>{" "}
                      <div className="text-xs text-muted-foreground mb-2">Block {anchor.block}</div>{" "}
                      <a
                        href={`${anchor.explorer}${anchor.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary flex items-center gap-1 hover:underline"
                        data-testid={`link-explorer-${anchor.type.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {" "}
                        <ExternalLink className="h-3 w-3" /> View on Explorer
                      </a>{" "}
                    </div>
                  ))}
                </div>{" "}
                <p className="text-xs text-muted-foreground flex items-center gap-2">
                  {" "}
                  <Shield className="h-3 w-3 text-primary flex-shrink-0" /> Testnet demonstration —
                  These records illustrate our anchoring capability on public Sepolia testnets.
                  Transaction IDs are illustrative; production anchoring will use mainnet
                  transactions with verifiable hashes.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* Blockchain Anchoring Roadmap */}
            <Card className="bg-card border-border">
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-foreground text-lg flex items-center gap-2">
                  {" "}
                  <Link2 className="h-5 w-5 text-primary" /> Blockchain Anchoring Roadmap
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-sm text-muted-foreground mb-4">
                  {" "}
                  Our integrity manifest is designed for optional blockchain anchoring, immutable
                  proof of document existence at specific points in time.
                </p>{" "}
                <div className="grid md:grid-cols-3 gap-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                        Current
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">SHA-256 Hashing</h4>{" "}
                    <p className="text-xs text-muted-foreground">
                      All documents stamped with cryptographic hashes
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30 text-xs">
                        Planned
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">Ethereum Mainnet</h4>{" "}
                    <p className="text-xs text-muted-foreground">
                      Merkle root anchored on-chain
                    </p>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <div className="flex items-center gap-2 mb-2">
                      {" "}
                      <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30 text-xs">
                        Planned
                      </Badge>{" "}
                    </div>{" "}
                    <h4 className="font-semibold text-foreground mb-1">Polygon & Arbitrum</h4>{" "}
                    <p className="text-xs text-muted-foreground">Multi-chain redundancy</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {/* Philosophy Quote */}
            <div className="mt-8 p-6 rounded-lg bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20 text-center">
              {" "}
              <blockquote className="text-lg text-foreground italic mb-2">
                {" "}
                "We don't ask you to trust us. We give you the cryptographic proof."
              </blockquote>{" "}
              <p className="text-sm text-muted-foreground">— Halogate Security Philosophy</p>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Responsible Disclosure */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <Bug className="h-6 w-6 text-primary" /> Responsible Disclosure
            </h2>{" "}
            <Card className="bg-card border-border">
              {" "}
              <CardContent className="p-6">
                {" "}
                <p className="text-muted-foreground mb-4">
                  {" "}
                  We appreciate security researchers who help keep our platform secure. If you
                  discover a security vulnerability, please report it responsibly.
                </p>{" "}
                <div className="grid md:grid-cols-2 gap-6">
                  {" "}
                  <div>
                    {" "}
                    <h3 className="font-semibold text-foreground mb-3">How to Report</h3>{" "}
                    <div className="p-4 rounded-lg bg-background/50 border border-border">
                      {" "}
                      <div className="flex items-center gap-2 mb-2">
                        {" "}
                        <Mail className="h-4 w-4 text-primary" />{" "}
                        <span className="text-sm font-medium text-foreground">
                          Security Reports
                        </span>{" "}
                      </div>{" "}
                      <a
                        href="mailto:support@halogate.io"
                        className="text-primary hover:underline"
                        data-testid="link-security-email"
                      >
                        {" "}
                        support@halogate.io
                      </a>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h3 className="font-semibold text-foreground mb-3">What to Include</h3>{" "}
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Detailed description
                        of the vulnerability
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Steps to reproduce
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Potential impact
                        assessment
                      </li>{" "}
                      <li className="flex items-center gap-2">
                        {" "}
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Your contact
                        information
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                </div>{" "}
                <p className="text-xs text-muted-foreground mt-4 flex items-center gap-2">
                  {" "}
                  <Shield className="h-3 w-3 text-primary" /> We commit to acknowledging reports
                  within 48 hours and updates throughout the resolution process.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Certifications & Roadmap */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <Award className="h-6 w-6 text-primary" /> Certifications & Audit Roadmap
            </h2>{" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              {certifications.map((cert) => (
                <Card key={cert.name} className="bg-card border-border">
                  {" "}
                  <CardContent className="p-4">
                    {" "}
                    <div className="flex items-start justify-between mb-3">
                      {" "}
                      <div>
                        {" "}
                        <h3 className="font-semibold text-foreground mb-1">{cert.name}</h3>{" "}
                        <p className="text-xs text-muted-foreground">{cert.issuer}</p>{" "}
                      </div>{" "}
                      <Badge className={`${cert.bgColor} ${cert.color} ${cert.borderColor} border`}>
                        {" "}
                        {cert.status}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mb-2">{cert.description}</p>{" "}
                    <div className="flex items-center gap-2 text-xs text-primary">
                      {" "}
                      <Calendar className="h-3 w-3" /> {cert.target}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Documentation */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              {" "}
              <BookOpen className="h-6 w-6 text-primary" /> Public Documentation
            </h2>{" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start justify-between">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <h3 className="font-semibold text-foreground mb-1">
                        Security & Privacy Posture
                      </h3>{" "}
                      <p className="text-sm text-muted-foreground mb-3">
                        {" "}
                        security documentation and practices
                      </p>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-primary hover:text-primary hover:bg-primary/10"
                        data-testid="button-security-posture"
                      >
                        <Link href="/security-posture">
                          {" "}
                          View Document
                          <ExternalLink className="ml-2 h-3 w-3" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start justify-between">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <h3 className="font-semibold text-foreground mb-1">
                        Compliance Journey Case Study
                      </h3>{" "}
                      <p className="text-sm text-muted-foreground mb-3">
                        {" "}
                        How we built SOC 2-ready infrastructure in 30 days
                      </p>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-primary hover:text-primary hover:bg-primary/10"
                        data-testid="button-case-study"
                      >
                        <Link href="/case-studies/compliance-journey">
                          {" "}
                          Read Case Study
                          <ExternalLink className="ml-2 h-3 w-3" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start justify-between">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <h3 className="font-semibold text-foreground mb-1">Subprocessors</h3>{" "}
                      <p className="text-sm text-muted-foreground mb-3">
                        {" "}
                        Third-party service providers and data processing
                      </p>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-primary hover:text-primary hover:bg-primary/10"
                        data-testid="button-subprocessors"
                      >
                        <Link href="/subprocessors">
                          {" "}
                          View List
                          <ExternalLink className="ml-2 h-3 w-3" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-card border-border hover:border-primary/30 transition-colors">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start justify-between">
                    {" "}
                    <div className="flex-1">
                      {" "}
                      <h3 className="font-semibold text-foreground mb-1">
                        Service Level Agreement
                      </h3>{" "}
                      <p className="text-sm text-muted-foreground mb-3">
                        {" "}
                        Uptime commitments and support response times
                      </p>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-primary hover:text-primary hover:bg-primary/10"
                        data-testid="button-sla"
                      >
                        <Link href="/sla">
                          {" "}
                          View SLA
                          <ExternalLink className="ml-2 h-3 w-3" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Contact */}
        <section className="py-12 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="bg-card border-border">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-foreground">
                  Questions About Our Security?
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-muted-foreground mb-4">
                  {" "}
                  We're happy to discuss our security practices, compliance program, or answer any
                  questions about our trust center.
                </p>{" "}
                <div className="flex flex-col sm:flex-row gap-4">
                  {" "}
                  <div className="flex-1 p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <h4 className="font-medium text-foreground mb-2">Security & Compliance</h4>{" "}
                    <a
                      href="mailto:support@halogate.io"
                      className="text-sm text-primary hover:underline"
                      data-testid="link-email-support"
                    >
                      {" "}
                      support@halogate.io
                    </a>{" "}
                  </div>{" "}
                  <div className="flex-1 p-4 rounded-lg bg-background/50 border border-border">
                    {" "}
                    <h4 className="font-medium text-foreground mb-2">Location</h4>{" "}
                    <p className="text-sm text-muted-foreground">Dallas, Texas 75228</p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      Governing Law: State of Texas, USA
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        {/* Footer CTA */}
        <section className="py-16 px-4 sm:px-6 border-t border-border bg-gradient-to-b from-transparent to-card/30">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <h2 className="text-3xl font-bold text-foreground mb-4">
              {" "}
              We Practice What We Preach
            </h2>{" "}
            <p className="text-lg text-muted-foreground mb-8">
              {" "}
              See how we used our own platform to achieve compliance readiness in 30 days.
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {" "}
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-compliance-journey"
              >
                <Link href="/case-studies/compliance-journey">
                  {" "}
                  Read Our Compliance Journey
                  <BookOpen className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-primary/30 text-primary hover:bg-primary/10"
                data-testid="button-request-demo"
              >
                <Link href="/request-demo">
                  {" "}
                  Request a Demo
                  <ExternalLink className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
