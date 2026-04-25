/**
 * Compliance Assessment Demo (Client-Side Simulation)
 *
 * This is an interactive demo/simulation that runs entirely in the browser.
 * All data is local state and will be lost on page refresh.
 * In a production deployment, assessment results would be persisted to the
 * `assessments` table via POST /api/assessments and linked to the user's
 * organization for audit trail purposes.
 */
import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  ClipboardList,
  FileQuestion,
  BarChart3,
  CheckCircle2,
  Play,
  RefreshCw,
  Shield,
  Scale,
  Lock,
  Clock,
  ArrowRight,
  AlertTriangle,
  Lightbulb,
  Users,
  Gavel,
  ShieldCheck,
  UserCheck,
  XCircle,
  Loader2,
  Target,
  Database,
  Eye,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface ProjectIntake {
  id: string;
  name: string;
  description: string;
  dataTypes: string[];
  processingPurpose: string;
  thirdParties: boolean;
  crossBorder: boolean;
}

interface QuestionnaireSection {
  id: string;
  category: "data_minimization" | "purpose_limitation" | "security" | "retention";
  title: string;
  questions: Question[];
  score: number;
  completed: boolean;
}

interface Question {
  id: string;
  text: string;
  riskWeight: number;
  answered: boolean;
  answer?: "yes" | "no" | "partial";
}

interface RiskAnalysis {
  overallScore: number;
  categoryScores: {
    category: string;
    score: number;
    level: "low" | "medium" | "high" | "critical";
  }[];
  recommendations: Recommendation[];
}

interface Recommendation {
  id: string;
  priority: "critical" | "high" | "medium" | "low";
  category: string;
  title: string;
  description: string;
  accepted: boolean;
}

interface Approval {
  id: string;
  role: "legal" | "security" | "privacy";
  name: string;
  title: string;
  status: "pending" | "reviewing" | "approved" | "rejected";
  comments?: string;
}

const initialProject: ProjectIntake = {
  id: "PIA-2024-0127",
  name: "Customer Analytics Platform",
  description: "New ML-powered analytics system for customer behavior prediction",
  dataTypes: ["Email", "Browsing History", "Purchase History", "Device Info", "Location"],
  processingPurpose: "Marketing personalization and customer segmentation",
  thirdParties: true,
  crossBorder: true,
};

const initialSections: QuestionnaireSection[] = [
  {
    id: "sec-1",
    category: "data_minimization",
    title: "Data Minimization",
    score: 0,
    completed: false,
    questions: [
      {
        id: "q1-1",
        text: "Is only necessary personal data collected for the stated purpose?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q1-2",
        text: "Are there mechanisms to prevent collection of excessive data?",
        riskWeight: 20,
        answered: false,
      },
      {
        id: "q1-3",
        text: "Is sensitive data collection limited and justified?",
        riskWeight: 30,
        answered: false,
      },
      {
        id: "q1-4",
        text: "Are data fields regularly reviewed for necessity?",
        riskWeight: 25,
        answered: false,
      },
    ],
  },
  {
    id: "sec-2",
    category: "purpose_limitation",
    title: "Purpose Limitation",
    score: 0,
    completed: false,
    questions: [
      {
        id: "q2-1",
        text: "Is the purpose of processing clearly defined and documented?",
        riskWeight: 30,
        answered: false,
      },
      {
        id: "q2-2",
        text: "Are there controls to prevent data use beyond stated purposes?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q2-3",
        text: "Is consent obtained for any secondary purposes?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q2-4",
        text: "Are purpose limitations communicated to data subjects?",
        riskWeight: 20,
        answered: false,
      },
    ],
  },
  {
    id: "sec-3",
    category: "security",
    title: "Security Measures",
    score: 0,
    completed: false,
    questions: [
      {
        id: "q3-1",
        text: "Is data encrypted at rest and in transit?",
        riskWeight: 30,
        answered: false,
      },
      {
        id: "q3-2",
        text: "Are access controls implemented based on least privilege?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q3-3",
        text: "Is there audit logging for data access and modifications?",
        riskWeight: 20,
        answered: false,
      },
      {
        id: "q3-4",
        text: "Are regular security assessments conducted?",
        riskWeight: 15,
        answered: false,
      },
      {
        id: "q3-5",
        text: "Is there an incident response plan for data breaches?",
        riskWeight: 10,
        answered: false,
      },
    ],
  },
  {
    id: "sec-4",
    category: "retention",
    title: "Data Retention",
    score: 0,
    completed: false,
    questions: [
      {
        id: "q4-1",
        text: "Is there a defined retention period for each data category?",
        riskWeight: 30,
        answered: false,
      },
      {
        id: "q4-2",
        text: "Are automated deletion mechanisms in place?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q4-3",
        text: "Is retention aligned with legal requirements?",
        riskWeight: 25,
        answered: false,
      },
      {
        id: "q4-4",
        text: "Are retention policies regularly reviewed?",
        riskWeight: 20,
        answered: false,
      },
    ],
  },
];

const initialRecommendations: Recommendation[] = [
  {
    id: "rec-1",
    priority: "critical",
    category: "Security",
    title: "Implement end-to-end encryption",
    description: "Deploy TLS 1.3 for all data in transit and AES-256",
    accepted: false,
  },
  {
    id: "rec-2",
    priority: "high",
    category: "Data Minimization",
    title: "Review data collection scope",
    description: "Limit location data collection to explicit user consent",
    accepted: false,
  },
  {
    id: "rec-3",
    priority: "high",
    category: "Purpose Limitation",
    title: "Document processing purposes",
    description: "Create detailed records of processing activities aligned with",
    accepted: false,
  },
  {
    id: "rec-4",
    priority: "medium",
    category: "Retention",
    title: "Implement retention automation",
    description: "Deploy automated data lifecycle management with configurable retention",
    accepted: false,
  },
  {
    id: "rec-5",
    priority: "medium",
    category: "Security",
    title: "Enable audit logging",
    description: "Implement immutable audit trails for all data access",
    accepted: false,
  },
  {
    id: "rec-6",
    priority: "low",
    category: "Purpose Limitation",
    title: "Enhance consent management",
    description: "Implement granular consent preferences for each processing purpose",
    accepted: false,
  },
];

const initialApprovals: Approval[] = [
  {
    id: "app-1",
    role: "legal",
    name: "Sarah Mitchell",
    title: "Chief Legal Officer",
    status: "pending",
  },
  {
    id: "app-2",
    role: "security",
    name: "James Chen",
    title: "Chief Information Security Officer",
    status: "pending",
  },
  {
    id: "app-3",
    role: "privacy",
    name: "Elena Rodriguez",
    title: "Data Protection Officer",
    status: "pending",
  },
];

export default function ComplianceAssessmentDemo() {
  const [activePhase, setActivePhase] = useState<"intake" | "assessment" | "analysis" | "approval">(
    "intake",
  );
  const [project] = useState<ProjectIntake>(initialProject);
  const [sections, setSections] = useState<QuestionnaireSection[]>(initialSections);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [isAssessing, setIsAssessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [riskAnalysis, setRiskAnalysis] = useState<RiskAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(initialRecommendations);
  const [approvals, setApprovals] = useState<Approval[]>(initialApprovals);
  const [logs, setLogs] = useState<string[]>([]);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const handleStartAssessment = () => {
    setActivePhase("assessment");
    addLog("Starting compliance assessment...");
    addLog(`Project: ${project.name}`);
    addLog(`Data types: ${project.dataTypes.join(", ")}`);
    toast({
      title: "Assessment Started",
      description: "Begin answering the risk questionnaire.",
    });
  };

  const handleAnswerQuestion = async (
    sectionIndex: number,
    questionIndex: number,
    answer: "yes" | "no" | "partial",
  ) => {
    setIsAssessing(true);

    const section = sections[sectionIndex];
    const question = section.questions[questionIndex];

    addLog(`Answered: "${question.text.substring(0, 40)}..." - ${answer.toUpperCase()}`);

    await new Promise((r) => setTimeout(r, 300));

    setSections((prev) => {
      const updated = [...prev];
      updated[sectionIndex] = {
        ...updated[sectionIndex],
        questions: updated[sectionIndex].questions.map((q, idx) =>
          idx === questionIndex ? { ...q, answered: true, answer } : q,
        ),
      };

      const answeredQuestions = updated[sectionIndex].questions.filter((q) => q.answered);
      const sectionScore = answeredQuestions.reduce((acc, q) => {
        const scoreMultiplier = q.answer === "yes" ? 1 : q.answer === "partial" ? 0.5 : 0;
        return acc + q.riskWeight * scoreMultiplier;
      }, 0);

      updated[sectionIndex].score = Math.round(sectionScore);
      updated[sectionIndex].completed = updated[sectionIndex].questions.every((q) => q.answered);

      return updated;
    });

    setIsAssessing(false);
  };

  const handleNextSection = () => {
    if (currentSectionIndex < sections.length - 1) {
      setCurrentSectionIndex(currentSectionIndex + 1);
      addLog(`Moving to section: ${sections[currentSectionIndex + 1].title}`);
    }
  };

  const handlePrevSection = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
    }
  };

  const runRiskAnalysis = async () => {
    setActivePhase("analysis");
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    addLog("Initiating automated risk analysis...");

    for (let progress = 0; progress <= 25; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Analyzing questionnaire responses...");

    for (let progress = 25; progress <= 50; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Calculating risk scores by category...");

    for (let progress = 50; progress <= 75; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Generating recommendations...");

    for (let progress = 75; progress <= 100; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }

    const categoryScores = sections.map((section) => {
      const level: "low" | "medium" | "high" | "critical" =
        section.score >= 80
          ? "low"
          : section.score >= 60
            ? "medium"
            : section.score >= 40
              ? "high"
              : "critical";

      return {
        category: section.title,
        score: section.score,
        level,
      };
    });

    const overallScore = Math.round(
      categoryScores.reduce((acc, cat) => acc + cat.score, 0) / categoryScores.length,
    );

    const analysis: RiskAnalysis = {
      overallScore,
      categoryScores,
      recommendations: initialRecommendations,
    };

    setRiskAnalysis(analysis);
    setIsAnalyzing(false);

    addLog(`Analysis complete. Overall risk score: ${overallScore}/100`);
    addLog(`Risk level: ${getRiskLevel(overallScore).toUpperCase()}`);

    toast({
      title: "Analysis Complete",
      description: `Overall risk score:${overallScore}/100`,
    });
  };

  const handleAcceptRecommendation = (recId: string) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === recId ? { ...rec, accepted: true } : rec)),
    );
    const rec = recommendations.find((r) => r.id === recId);
    addLog(`Accepted recommendation: ${rec?.title}`);
  };

  const handleApprovalAction = async (approvalId: string, action: "approve" | "reject") => {
    const approval = approvals.find((a) => a.id === approvalId);
    if (!approval) return;

    setApprovals((prev) =>
      prev.map((a) => (a.id === approvalId ? { ...a, status: "reviewing" } : a)),
    );

    addLog(`${approval.name} (${approval.title}) is reviewing...`);
    await new Promise((r) => setTimeout(r, 1000));

    setApprovals((prev) =>
      prev.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: action === "approve" ? "approved" : "rejected",
              comments:
                action === "approve"
                  ? "Approved with implemented recommendations"
                  : "Requires additional controls",
            }
          : a,
      ),
    );

    addLog(`${approval.name} has ${action === "approve" ? "APPROVED" : "REJECTED"} the assessment`);

    toast({
      title: action === "approve" ? "Approval Received" : "Assessment Rejected",
      description: `${approval.name}has${action === "approve" ? "approved" : "rejected"}the assessment`,
      variant: action === "approve" ? "default" : "destructive",
    });
  };

  const handleReset = () => {
    setActivePhase("intake");
    setSections(initialSections);
    setCurrentSectionIndex(0);
    setIsAssessing(false);
    setIsAnalyzing(false);
    setAnalysisProgress(0);
    setRiskAnalysis(null);
    setRecommendations(initialRecommendations);
    setApprovals(initialApprovals);
    setLogs([]);
  };

  const getRiskLevel = (score: number): string => {
    if (score >= 80) return "low";
    if (score >= 60) return "medium";
    if (score >= 40) return "high";
    return "critical";
  };

  const getRiskColor = (score: number): string => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    if (score >= 40) return "text-orange-600";
    return "text-red-600";
  };

  const getRiskBgColor = (score: number): string => {
    if (score >= 80) return "bg-green-600";
    if (score >= 60) return "bg-yellow-600";
    if (score >= 40) return "bg-orange-600";
    return "bg-red-600";
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "data_minimization":
        return <Database className="h-4 w-4" />;
      case "purpose_limitation":
        return <Target className="h-4 w-4" />;
      case "security":
        return <Lock className="h-4 w-4" />;
      case "retention":
        return <Clock className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const getApprovalIcon = (role: string) => {
    switch (role) {
      case "legal":
        return <Gavel className="h-5 w-5" />;
      case "security":
        return <ShieldCheck className="h-5 w-5" />;
      case "privacy":
        return <Eye className="h-5 w-5" />;
      default:
        return <Users className="h-5 w-5" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-600 text-white">High</Badge>;
      case "medium":
        return <Badge variant="secondary">Medium</Badge>;
      case "low":
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const completedSections = sections.filter((s) => s.completed).length;
  const allSectionsComplete = completedSections === sections.length;
  const acceptedRecommendations = recommendations.filter((r) => r.accepted).length;
  const allApproved = approvals.every((a) => a.status === "approved");
  const anyRejected = approvals.some((a) => a.status === "rejected");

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
                  Compliance Assessment (PIA/DPIA)
                </h1>{" "}
                <p className="text-muted-foreground">
                  Privacy Impact Assessment workflow simulation
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Scale className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {" "}
          <Card className={activePhase === "intake" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <ClipboardList className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Intake
                </CardTitle>{" "}
                {activePhase !== "intake" && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Project details review</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("intake")}
                variant={activePhase === "intake" ? "default" : "outline"}
                data-testid="button-phase-intake"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "assessment" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <FileQuestion className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Assessment
                </CardTitle>{" "}
                {allSectionsComplete && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Risk questionnaire</p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {completedSections}/{sections.length} sections
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("assessment")}
                  variant={activePhase === "assessment" ? "default" : "outline"}
                  disabled={activePhase === "intake"}
                  data-testid="button-phase-assessment"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "analysis" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <BarChart3 className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Analysis
                </CardTitle>{" "}
                {riskAnalysis && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Risk scoring</p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {" "}
                  {riskAnalysis ? `Score: ${riskAnalysis.overallScore}` : "Pending"}
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("analysis")}
                  variant={activePhase === "analysis" ? "default" : "outline"}
                  disabled={!allSectionsComplete}
                  data-testid="button-phase-analysis"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "approval" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <UserCheck className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Approval
                </CardTitle>{" "}
                {allApproved && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                {anyRejected && <XCircle className="h-5 w-5 text-red-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Stakeholder sign-off</p>{" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <span className="text-sm font-medium">
                  {" "}
                  {approvals.filter((a) => a.status === "approved").length}/{approvals.length}{" "}
                  approved
                </span>{" "}
                <Button
                  size="sm"
                  onClick={() => setActivePhase("approval")}
                  variant={activePhase === "approval" ? "default" : "outline"}
                  disabled={!riskAnalysis}
                  data-testid="button-phase-approval"
                >
                  {" "}
                  View
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2">
            {" "}
            {activePhase === "intake" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Project Intake</CardTitle>{" "}
                      <CardDescription>
                        Review the project details before starting
                      </CardDescription>{" "}
                    </div>{" "}
                    <Button onClick={handleStartAssessment} data-testid="button-start-assessment">
                      {" "}
                      <Play className="h-4 w-4 mr-2" /> Start Assessment
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-6">
                    {" "}
                    <div className="p-4 border rounded-md">
                      {" "}
                      <div className="flex items-center gap-3 mb-4">
                        {" "}
                        <div className="p-2 rounded-md bg-primary/10">
                          {" "}
                          <ClipboardList className="h-5 w-5 text-primary" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="font-semibold text-lg" data-testid="text-project-name">
                            {project.name}
                          </div>{" "}
                          <div className="text-sm text-muted-foreground">{project.id}</div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <p
                        className="text-muted-foreground mb-4"
                        data-testid="text-project-description"
                      >
                        {" "}
                        {project.description}
                      </p>{" "}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <div className="text-sm font-medium mb-2">Data Types Collected</div>{" "}
                          <div className="flex flex-wrap gap-2">
                            {" "}
                            {project.dataTypes.map((type) => (
                              <Badge
                                key={type}
                                variant="secondary"
                                data-testid={`badge-datatype-${type.toLowerCase().replace(" ", "-")}`}
                              >
                                {" "}
                                {type}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="text-sm font-medium mb-2">Processing Purpose</div>{" "}
                          <p className="text-sm text-muted-foreground">
                            {project.processingPurpose}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {project.thirdParties ? (
                            <Badge className="bg-orange-600 text-white">
                              {" "}
                              <AlertTriangle className="h-3 w-3 mr-1" /> Third-Party Sharing
                            </Badge>
                          ) : (
                            <Badge variant="outline">No Third Parties</Badge>
                          )}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {project.crossBorder ? (
                            <Badge className="bg-orange-600 text-white">
                              {" "}
                              <AlertTriangle className="h-3 w-3 mr-1" /> Cross-Border Transfer
                            </Badge>
                          ) : (
                            <Badge variant="outline">Domestic Only</Badge>
                          )}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-md">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />{" "}
                        <div>
                          {" "}
                          <div className="font-medium text-yellow-800 dark:text-yellow-200">
                            DPIA Required
                          </div>{" "}
                          <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                            {" "}
                            This project involves high-risk processing activities including ML-based
                            profiling, third-party data sharing, and cross-border transfers. A full
                            Data Protection Impact Assessment is required under GDPR Article 35.
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "assessment" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Risk Questionnaire</CardTitle>{" "}
                      <CardDescription>
                        {" "}
                        Section {currentSectionIndex + 1} of {sections.length}:{" "}
                        {sections[currentSectionIndex].title}
                      </CardDescription>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Badge variant="secondary">
                        {" "}
                        {getCategoryIcon(sections[currentSectionIndex].category)}
                        <span className="ml-1">{sections[currentSectionIndex].title}</span>{" "}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="mb-6">
                    {" "}
                    <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground mb-2">
                      {" "}
                      <span>Section Progress</span>{" "}
                      <span>
                        {" "}
                        {sections[currentSectionIndex].questions.filter((q) => q.answered).length}/
                        {sections[currentSectionIndex].questions.length} questions
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={
                        (sections[currentSectionIndex].questions.filter((q) => q.answered).length /
                          sections[currentSectionIndex].questions.length) *
                        100
                      }
                      className="h-2"
                      data-testid="progress-section"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-4">
                    {" "}
                    {sections[currentSectionIndex].questions.map((question, qIndex) => (
                      <div
                        key={question.id}
                        className={`p-4 border rounded-md transition-colors ${
                          question.answered ? "bg-muted/50" : ""
                        }`}
                        data-testid={`question-${question.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-4">
                          {" "}
                          <div className="flex-1">
                            {" "}
                            <p className="font-medium">{question.text}</p>{" "}
                            <div className="flex items-center gap-2 mt-1">
                              {" "}
                              <span className="text-xs text-muted-foreground">
                                Risk Weight: {question.riskWeight}%
                              </span>{" "}
                              {question.answered && (
                                <Badge
                                  variant={
                                    question.answer === "yes"
                                      ? "default"
                                      : question.answer === "partial"
                                        ? "secondary"
                                        : "destructive"
                                  }
                                  className="text-xs"
                                >
                                  {" "}
                                  {question.answer?.toUpperCase()}
                                </Badge>
                              )}
                            </div>{" "}
                          </div>{" "}
                          {!question.answered && (
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {" "}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleAnswerQuestion(currentSectionIndex, qIndex, "no")
                                }
                                disabled={isAssessing}
                                data-testid={`button-answer-no-${question.id}`}
                              >
                                {" "}
                                No
                              </Button>{" "}
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  handleAnswerQuestion(currentSectionIndex, qIndex, "partial")
                                }
                                disabled={isAssessing}
                                data-testid={`button-answer-partial-${question.id}`}
                              >
                                {" "}
                                Partial
                              </Button>{" "}
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleAnswerQuestion(currentSectionIndex, qIndex, "yes")
                                }
                                disabled={isAssessing}
                                data-testid={`button-answer-yes-${question.id}`}
                              >
                                {" "}
                                Yes
                              </Button>{" "}
                            </div>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t">
                    {" "}
                    <Button
                      variant="outline"
                      onClick={handlePrevSection}
                      disabled={currentSectionIndex === 0}
                      data-testid="button-prev-section"
                    >
                      {" "}
                      Previous Section
                    </Button>{" "}
                    <div className="text-center">
                      {" "}
                      <div className="text-sm font-medium">Section Score</div>{" "}
                      <div
                        className={`text-2xl font-bold ${getRiskColor(sections[currentSectionIndex].score)}`}
                      >
                        {" "}
                        {sections[currentSectionIndex].score}%
                      </div>{" "}
                    </div>{" "}
                    {currentSectionIndex < sections.length - 1 ? (
                      <Button
                        onClick={handleNextSection}
                        disabled={!sections[currentSectionIndex].completed}
                        data-testid="button-next-section"
                      >
                        {" "}
                        Next Section
                        <ArrowRight className="h-4 w-4 ml-2" />{" "}
                      </Button>
                    ) : (
                      <Button
                        onClick={runRiskAnalysis}
                        disabled={!allSectionsComplete || isAnalyzing}
                        data-testid="button-run-analysis"
                      >
                        {" "}
                        {isAnalyzing ? (
                          <>
                            {" "}
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...
                          </>
                        ) : (
                          <>
                            {" "}
                            <BarChart3 className="h-4 w-4 mr-2" /> Run Analysis
                          </>
                        )}
                      </Button>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "analysis" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle>Risk Analysis</CardTitle>{" "}
                      <CardDescription>
                        Automated risk scoring and recommendations
                      </CardDescription>{" "}
                    </div>{" "}
                    {!riskAnalysis && !isAnalyzing && (
                      <Button onClick={runRiskAnalysis} data-testid="button-start-analysis">
                        {" "}
                        <Play className="h-4 w-4 mr-2" /> Run Analysis
                      </Button>
                    )}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {isAnalyzing && (
                    <div className="space-y-4">
                      {" "}
                      <div className="text-center py-8">
                        {" "}
                        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />{" "}
                        <p className="text-muted-foreground">Analyzing risk profile...</p>{" "}
                      </div>{" "}
                      <Progress
                        value={analysisProgress}
                        className="h-2"
                        data-testid="progress-analysis"
                      />{" "}
                      <p className="text-sm text-center text-muted-foreground">
                        {analysisProgress}% complete
                      </p>{" "}
                    </div>
                  )}
                  {riskAnalysis && (
                    <div className="space-y-6">
                      {" "}
                      <div className="text-center p-6 border rounded-md">
                        {" "}
                        <div className="text-sm text-muted-foreground mb-2">
                          Overall Risk Score
                        </div>{" "}
                        <div
                          className={`text-5xl font-bold ${getRiskColor(riskAnalysis.overallScore)}`}
                          data-testid="text-overall-score"
                        >
                          {" "}
                          {riskAnalysis.overallScore}
                        </div>{" "}
                        <div className="text-sm text-muted-foreground mt-2">out of 100</div>{" "}
                        <Badge
                          className={`mt-3 ${getRiskBgColor(riskAnalysis.overallScore)} text-white`}
                          data-testid="badge-risk-level"
                        >
                          {" "}
                          {getRiskLevel(riskAnalysis.overallScore).toUpperCase()} RISK
                        </Badge>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h3 className="font-semibold mb-4">Category Breakdown</h3>{" "}
                        <div className="space-y-4">
                          {" "}
                          {riskAnalysis.categoryScores.map((cat, index) => (
                            <div
                              key={index}
                              className="space-y-2"
                              data-testid={`category-score-${index}`}
                            >
                              {" "}
                              <div className="flex items-center justify-between gap-2">
                                {" "}
                                <span className="font-medium">{cat.category}</span>{" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <span className={`font-semibold ${getRiskColor(cat.score)}`}>
                                    {" "}
                                    {cat.score}%
                                  </span>{" "}
                                  <Badge
                                    variant={
                                      cat.level === "low"
                                        ? "default"
                                        : cat.level === "medium"
                                          ? "secondary"
                                          : "destructive"
                                    }
                                    className="text-xs"
                                  >
                                    {" "}
                                    {cat.level}
                                  </Badge>{" "}
                                </div>{" "}
                              </div>{" "}
                              <Progress
                                value={cat.score}
                                className={`h-2 ${cat.score >= 80 ? "[&>div]:bg-green-600" : cat.score >= 60 ? "[&>div]:bg-yellow-600" : cat.score >= 40 ? "[&>div]:bg-orange-600" : "[&>div]:bg-red-600"}`}
                              />{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </div>{" "}
                      <div className="pt-4 border-t">
                        {" "}
                        <Button
                          onClick={() => setActivePhase("approval")}
                          className="w-full"
                          data-testid="button-proceed-approval"
                        >
                          {" "}
                          Proceed to Approval
                          <ArrowRight className="h-4 w-4 ml-2" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "approval" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Stakeholder Approval</CardTitle>{" "}
                  <CardDescription>Required sign-offs from Legal, Security</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    {approvals.map((approval) => (
                      <div
                        key={approval.id}
                        className="flex items-center justify-between gap-4 p-4 border rounded-md"
                        data-testid={`approval-${approval.role}`}
                      >
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div
                            className={`p-2 rounded-md ${
                              approval.status === "approved"
                                ? "bg-green-100 dark:bg-green-950"
                                : approval.status === "rejected"
                                  ? "bg-red-100 dark:bg-red-950"
                                  : approval.status === "reviewing"
                                    ? "bg-yellow-100 dark:bg-yellow-950"
                                    : "bg-muted"
                            }`}
                          >
                            {" "}
                            {getApprovalIcon(approval.role)}
                          </div>{" "}
                          <div>
                            {" "}
                            <div className="font-medium">{approval.name}</div>{" "}
                            <div className="text-sm text-muted-foreground">{approval.title}</div>{" "}
                            {approval.comments && (
                              <div className="text-sm text-muted-foreground mt-1 italic">
                                {" "}
                                "{approval.comments}"
                              </div>
                            )}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {approval.status === "pending" && (
                            <>
                              {" "}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleApprovalAction(approval.id, "reject")}
                                data-testid={`button-reject-${approval.role}`}
                              >
                                {" "}
                                <XCircle className="h-4 w-4 mr-1" /> Reject
                              </Button>{" "}
                              <Button
                                size="sm"
                                onClick={() => handleApprovalAction(approval.id, "approve")}
                                data-testid={`button-approve-${approval.role}`}
                              >
                                {" "}
                                <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                              </Button>{" "}
                            </>
                          )}
                          {approval.status === "reviewing" && (
                            <Badge variant="secondary">
                              {" "}
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Reviewing
                            </Badge>
                          )}
                          {approval.status === "approved" && (
                            <Badge className="bg-green-600 text-white">
                              {" "}
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Approved
                            </Badge>
                          )}
                          {approval.status === "rejected" && (
                            <Badge variant="destructive">
                              {" "}
                              <XCircle className="h-3 w-3 mr-1" /> Rejected
                            </Badge>
                          )}
                        </div>{" "}
                      </div>
                    ))}
                    {allApproved && (
                      <div className="mt-6 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-md">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <CheckCircle2 className="h-6 w-6 text-green-600" />{" "}
                          <div>
                            {" "}
                            <div className="font-semibold text-green-800 dark:text-green-200">
                              Assessment Approved
                            </div>{" "}
                            <p className="text-sm text-green-700 dark:text-green-300">
                              {" "}
                              All stakeholders have approved the privacy impact assessment. The
                              project may proceed with implementation.
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    )}
                    {anyRejected && (
                      <div className="mt-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-md">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <XCircle className="h-6 w-6 text-red-600" />{" "}
                          <div>
                            {" "}
                            <div className="font-semibold text-red-800 dark:text-red-200">
                              Assessment Requires Revision
                            </div>{" "}
                            <p className="text-sm text-red-700 dark:text-red-300">
                              {" "}
                              One or more stakeholders have requested changes. Please review the
                              feedback and update the assessment.
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            {riskAnalysis && (
              <Card>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-lg flex items-center gap-2">
                    {" "}
                    <Lightbulb className="h-5 w-5" /> Recommendations
                  </CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {acceptedRecommendations}/{recommendations.length} accepted
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[300px]">
                    {" "}
                    <div className="space-y-3 pr-4">
                      {" "}
                      {recommendations.map((rec) => (
                        <div
                          key={rec.id}
                          className={`p-3 border rounded-md ${rec.accepted ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900" : ""}`}
                          data-testid={`recommendation-${rec.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              {getPriorityBadge(rec.priority)}
                              <Badge variant="outline" className="text-xs">
                                {rec.category}
                              </Badge>{" "}
                            </div>{" "}
                            {rec.accepted && (
                              <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                            )}
                          </div>{" "}
                          <div className="font-medium text-sm">{rec.title}</div>{" "}
                          <p className="text-xs text-muted-foreground mt-1">{rec.description}</p>{" "}
                          {!rec.accepted && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="mt-2 w-full"
                              onClick={() => handleAcceptRecommendation(rec.id)}
                              data-testid={`button-accept-${rec.id}`}
                            >
                              {" "}
                              Accept Recommendation
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>{" "}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <ClipboardList className="h-5 w-5" /> Section Progress
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  {sections.map((section, index) => (
                    <div
                      key={section.id}
                      className={`flex items-center justify-between gap-3 p-2 rounded-md cursor-pointer ${
                        index === currentSectionIndex && activePhase === "assessment"
                          ? "bg-primary/10"
                          : ""
                      }`}
                      onClick={() => {
                        if (activePhase === "assessment") {
                          setCurrentSectionIndex(index);
                        }
                      }}
                      data-testid={`section-nav-${section.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {getCategoryIcon(section.category)}
                        <span className="text-sm font-medium">{section.title}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {section.completed && (
                          <span className={`text-sm font-semibold ${getRiskColor(section.score)}`}>
                            {" "}
                            {section.score}%
                          </span>
                        )}
                        {section.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <div className="h-4 w-4 border-2 rounded-full border-muted-foreground/30" />
                        )}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg">Activity Log</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[200px]">
                  {" "}
                  <div className="space-y-2 text-sm font-mono pr-4">
                    {" "}
                    {logs.length === 0 ? (
                      <p className="text-muted-foreground">No activity yet...</p>
                    ) : (
                      logs.map((log, index) => (
                        <p
                          key={index}
                          className="text-muted-foreground text-xs"
                          data-testid={`log-entry-${index}`}
                        >
                          {" "}
                          {log}
                        </p>
                      ))
                    )}
                  </div>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
