import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  FileCheck,
  ArrowLeft,
  Save,
  Send,
  Calendar,
  Target,
  TrendingUp,
  Shield,
  AlertTriangle,
  Database,
  FileText,
  GraduationCap,
  Users,
  Bell,
  Building,
  Lightbulb,
  BarChart3,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "wouter";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";
import { format } from "date-fns";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

interface MaturityAssessment {
  id: string;
  assessmentNumber: string;
  assessmentDate: string | null;
  assessorName: string | null;
  governanceScore: number | null;
  riskManagementScore: number | null;
  dataInventoryScore: number | null;
  policiesScore: number | null;
  trainingScore: number | null;
  subjectRightsScore: number | null;
  incidentResponseScore: number | null;
  vendorManagementScore: number | null;
  privacyByDesignScore: number | null;
  monitoringAuditScore: number | null;
  overallScore: number | null;
  overallLevel: string | null;
  targetLevel: string | null;
  strengths: string | null;
  weaknesses: string | null;
  recommendations: string | null;
  status: string | null;
  completedAt: string | null;
  createdAt: string;
}

interface MaturityQuestion {
  id: string;
  domain: string;
  questionNumber: number;
  questionText: string;
  helpText: string | null;
  level1Description: string | null;
  level2Description: string | null;
  level3Description: string | null;
  level4Description: string | null;
  level5Description: string | null;
  weight: number | null;
  isRequired: boolean | null;
  orderIndex: number;
}

interface MaturityResponse {
  id: string;
  assessmentId: string;
  questionId: string;
  score: number;
  notes: string | null;
}

const DOMAINS = [
  { key: "governance", label: "Governance", icon: Shield },
  { key: "risk_management", label: "Risk Management", icon: AlertTriangle },
  { key: "data_inventory", label: "Data Inventory", icon: Database },
  { key: "policies_procedures", label: "Policies & Procedures", icon: FileText },
  { key: "training_awareness", label: "Training & Awareness", icon: GraduationCap },
  { key: "subject_rights", label: "Subject Rights", icon: Users },
  { key: "incident_response", label: "Incident Response", icon: Bell },
  { key: "vendor_management", label: "Vendor Management", icon: Building },
  { key: "privacy_by_design", label: "Privacy by Design", icon: Lightbulb },
  { key: "monitoring_audit", label: "Monitoring & Audit", icon: BarChart3 },
];

const MATURITY_LEVELS = [
  { level: 1, label: "Ad-hoc", description: "Informal, reactive, undocumented" },
  { level: 2, label: "Repeatable", description: "Some documented processes" },
  { level: 3, label: "Defined", description: "Enterprise-wide policies" },
  { level: 4, label: "Managed", description: "Measured and monitored" },
  { level: 5, label: "Optimized", description: "Continuous improvement" },
];

const DEFAULT_QUESTIONS: Record<string, Array<{ question: string; helpText: string }>> = {
  governance: [
    {
      question: "Is there a designated privacy officer or team responsible for privacy compliance?",
      helpText:
        "A dedicated privacy leader demonstrates formal accountability and governance maturity. This is required under GDPR for many organizations.",
    },
    {
      question: "Does leadership actively support and fund privacy initiatives?",
      helpText:
        "Executive sponsorship signals that privacy is a business priority, not an afterthought. Budget allocation indicates real commitment to compliance.",
    },
    {
      question: "Is there a privacy governance committee or steering group?",
      helpText:
        "Cross-functional governance ensures privacy considerations are embedded across departments. This prevents siloed thinking and ensures accountability.",
    },
  ],
  risk_management: [
    {
      question: "Are privacy risks identified, assessed, and documented systematically?",
      helpText:
        "Systematic risk assessment methodology (annual or continuous) is fundamental to demonstrating due diligence and managing liability.",
    },
    {
      question: "Is there a privacy risk register that is regularly updated?",
      helpText:
        "A living risk register shows regulators you're actively tracking and managing privacy threats. Stale registers signal weak governance.",
    },
    {
      question: "Are risk mitigation strategies implemented and monitored?",
      helpText:
        "Identifying risks is only half the battle — you must demonstrate that mitigations are in place and working, with ongoing monitoring.",
    },
  ],
  data_inventory: [
    {
      question: "Is there a data inventory/mapping of personal data?",
      helpText:
        "A complete, accurate data inventory is mandatory under GDPR (Records of Processing Activities). Without it, you can't demonstrate data minimization or purpose limitation.",
    },
    {
      question: "Are data flows documented including cross-border transfers?",
      helpText:
        "Understanding data flows is critical for identifying compliance risks. Undocumented transfers across borders can trigger major regulatory violations.",
    },
    {
      question: "Is data classification implemented and enforced?",
      helpText:
        "Data classification drives appropriate controls. Treating sensitive personal data the same as public data leaves you exposed to breach penalties.",
    },
  ],
  policies_procedures: [
    {
      question: "Are privacy policies comprehensive, current, and accessible?",
      helpText:
        "Privacy policies are your legal foundation and a regulatory requirement. Outdated policies suggest your organization isn't staying current with regulations.",
    },
    {
      question: "Are procedures documented for key privacy operations?",
      helpText:
        "Documented SOPs (Subject Requests, breach response, data deletion) are mandatory under GDPR and most privacy laws. Absence of procedures is evidence of non-compliance.",
    },
    {
      question: "Is there a policy exception process with appropriate approvals?",
      helpText:
        "A clear exception process prevents shadow practices and demonstrates governance. Without it, stakeholders may bypass policies when convenient.",
    },
  ],
  training_awareness: [
    {
      question: "Is privacy training provided to all employees at onboarding?",
      helpText:
        "Onboarding training establishes baseline knowledge about your privacy program. Employees can't comply with rules they don't know exist.",
    },
    {
      question: "Is there ongoing privacy awareness and refresher training?",
      helpText:
        "Privacy threats and regulations evolve constantly. Recurring training (often required annually) keeps employees engaged and up-to-date.",
    },
    {
      question: "Is role-specific privacy training provided to key personnel?",
      helpText:
        "Data handlers, IT, HR, and managers need specialized training for their roles. Generic training misses critical job-specific compliance obligations.",
    },
  ],
  subject_rights: [
    {
      question: "Is there a documented process for handling data subject requests?",
      helpText:
        "A clear intake and verification process is required under GDPR, CCPA, and other laws. Without processes, you risk missing deadlines or fulfilling illegitimate requests.",
    },
    {
      question: "Are data subject requests tracked and responded to within deadlines?",
      helpText:
        "GDPR mandates 30-day response times; other laws have different deadlines. Late responses trigger regulatory fines and customer complaints.",
    },
    {
      question: "Are identity verification procedures adequate and documented?",
      helpText:
        "Over-verification can become a privacy concern; under-verification allows unauthorized access to personal data. Balanced procedures protect both parties.",
    },
  ],
  incident_response: [
    {
      question: "Is there a documented privacy incident response plan?",
      helpText:
        "A tested incident response plan is required under GDPR, NIS2, and other regulations. Plans reduce response time, limit damage, and demonstrate preparedness.",
    },
    {
      question: "Are incidents classified and escalated appropriately?",
      helpText:
        "Proper classification ensures serious breaches get immediate executive attention. Unclassified incidents can result in delayed breach notifications and regulatory fines.",
    },
    {
      question: "Are breach notification timelines and procedures defined?",
      helpText:
        "Breach notification deadlines (30 days under GDPR) are strict. Failing to notify regulators on time triggers automatic penalties separate from the breach itself.",
    },
  ],
  vendor_management: [
    {
      question: "Is there a vendor privacy due diligence process?",
      helpText:
        "Assessing third-party privacy practices is mandatory under GDPR (Processor Assessment). You remain liable for vendor breaches, making due diligence critical.",
    },
    {
      question: "Are data processing agreements in place with all processors?",
      helpText:
        "Data Processing Agreements are legally required under GDPR when third parties process personal data on your behalf. Absence of DPAs is a direct violation.",
    },
    {
      question: "Are vendors monitored for ongoing privacy compliance?",
      helpText:
        "One-time assessment is insufficient. Ongoing monitoring (audits, updates to SOC2) ensures vendors stay compliant and don't cut corners over time.",
    },
  ],
  privacy_by_design: [
    {
      question: "Is privacy integrated into the product/service development lifecycle?",
      helpText:
        "Privacy-by-design is a GDPR requirement. Bolting on privacy after development is expensive and often exposes users to unnecessary risks.",
    },
    {
      question: "Are Privacy Impact Assessments conducted for new initiatives?",
      helpText:
        "DPIAs are mandatory under GDPR for high-risk processing. Skipping them is evidence of non-compliance and can result in regulatory action.",
    },
    {
      question: "Are privacy-enhancing technologies considered and implemented?",
      helpText:
        "Encryption, anonymization, pseudonymization, and data minimization technologies reduce breach impact and demonstrate compliance intent to regulators.",
    },
  ],
  monitoring_audit: [
    {
      question: "Are privacy controls regularly tested and audited?",
      helpText:
        "Regular internal audits (required under ISO 27001 and SOC 2) provide evidence that controls are working. Absence of testing suggests controls are untested.",
    },
    {
      question: "Are privacy metrics tracked and reported to leadership?",
      helpText:
        "Metrics (KPIs) like breach response times, training completion, audit findings demonstrate that privacy is measured and managed like other business processes.",
    },
    {
      question: "Are audit findings tracked to remediation completion?",
      helpText:
        "Audits without follow-up remediation are meaningless. Tracking remediation shows regulators and auditors that you take findings seriously.",
    },
  ],
};

const DOMAIN_TO_GAP_MAPPING: Record<string, { frameworks: string[]; policyTypes: string[] }> = {
  Governance: { frameworks: ["SOC2", "ISO27001"], policyTypes: ["data_governance", "compliance"] },
  "Risk Management": { frameworks: ["SOC2", "ISO27001", "DORA"], policyTypes: ["risk_management"] },
  "Data Inventory": {
    frameworks: ["GDPR", "CCPA"],
    policyTypes: ["data_inventory", "data_processing"],
  },
  "Policies & Procedures": {
    frameworks: ["GDPR", "ISO27001", "SOC2"],
    policyTypes: ["information_security", "privacy_policy"],
  },
  "Training & Awareness": { frameworks: ["ISO27001", "NIS2"], policyTypes: ["training"] },
  "Subject Rights": {
    frameworks: ["GDPR", "CCPA", "HIPAA"],
    policyTypes: ["data_subject_rights", "consent_policy"],
  },
  "Incident Response": { frameworks: ["GDPR", "DORA", "NIS2"], policyTypes: ["incident_response"] },
  "Vendor Management": { frameworks: ["ISO27001", "DORA"], policyTypes: ["vendor_management"] },
  "Privacy by Design": { frameworks: ["GDPR"], policyTypes: ["privacy_by_design", "dpia"] },
  "Monitoring & Audit": {
    frameworks: ["SOC2", "ISO27001", "PCI-DSS"],
    policyTypes: ["operations", "security_testing"],
  },
};

function getScoreColor(score: number | null): string {
  if (score === null) return "bg-muted text-muted-foreground";
  if (score <= 2) return "bg-red-500/10 text-red-600 dark:text-red-400";
  if (score === 3) return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400";
  return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
}

function getScoreBarColor(score: number): string {
  if (score <= 2) return "#ef4444";
  if (score === 3) return "#eab308";
  return "#22c55e";
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "completed":
      return (
        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          Completed
        </Badge>
      );
    case "in_progress":
      return <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400">In Progress</Badge>;
    default:
      return <Badge variant="secondary">Draft</Badge>;
  }
}

function MaturityAssessmentContent({ showHeader = true }: { showHeader?: boolean }) {
  const { toast } = useToast();
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("governance");
  const [localResponses, setLocalResponses] = useState<
    Record<string, { score: number; notes: string }>
  >({});
  const [isCreating, setIsCreating] = useState(false);
  const [gapData, setGapData] = useState<any>(null);

  const loadGapsMutation = useMutation({
    mutationFn: async () => {
      const fwResponse = await apiRequest("GET", "/api/ai/gap-frameworks");
      const fwData = await fwResponse.json();
      const allKeys = fwData.frameworks.map((f: any) => f.key);
      const response = await apiRequest("POST", "/api/ai/analyze-gaps", { frameworks: allKeys });
      return response.json();
    },
    onSuccess: (data) => setGapData(data),
  });

  const getGapCountForDomain = (domainLabel: string): number => {
    if (!gapData?.gaps) return 0;
    const mapping = DOMAIN_TO_GAP_MAPPING[domainLabel];
    if (!mapping) return 0;
    return gapData.gaps.filter(
      (g: any) =>
        mapping.frameworks.includes(g.framework) && mapping.policyTypes.includes(g.policyType),
    ).length;
  };

  const {
    data: assessments = [],
    isLoading: assessmentsLoading,
    isError: assessmentsError,
  } = useQuery<MaturityAssessment[]>({
    queryKey: ["/api/maturity-assessments"],
  });

  const {
    data: currentAssessment,
    isLoading: assessmentLoading,
    isError: assessmentError,
  } = useQuery<MaturityAssessment>({
    queryKey: ["/api/maturity-assessments", selectedAssessment],
    enabled: !!selectedAssessment,
  });

  const { data: questions = [] } = useQuery<MaturityQuestion[]>({
    queryKey: ["/api/maturity-questions"],
  });

  const { data: savedResponses = [] } = useQuery<MaturityResponse[]>({
    queryKey: ["/api/maturity-responses", selectedAssessment],
    enabled: !!selectedAssessment,
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/maturity-assessments", {
        status: "draft",
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/maturity-assessments"] });
      setSelectedAssessment(data.id);
      setIsCreating(false);
      toast({
        title: "Assessment created",
        description: `Assessment${data.assessmentNumber}created`,
      });
    },
    onError: (error: Error) => {
      const message = error.message.includes("403")
        ? "You don't have permission to create assessments. Please contact your administrator."
        : error.message.includes("401")
          ? "Please log in to create assessments."
          : "Failed to create assessment. Please try again.";
      toast({ title: "Error", description: message, variant: "destructive" });
    },
  });

  const updateAssessmentMutation = useMutation({
    mutationFn: async (data: Partial<MaturityAssessment>) => {
      const res = await apiRequest(
        "PATCH",
        `/api/maturity-assessments/${selectedAssessment}`,
        data,
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/maturity-assessments"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/maturity-assessments", selectedAssessment],
      });
      toast({ title: "Progress saved", description: "Your assessment saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save progress", variant: "destructive" });
    },
  });

  const saveResponseMutation = useMutation({
    mutationFn: async (data: { questionId: string; score: number; notes?: string }) => {
      const res = await apiRequest("POST", "/api/maturity-responses", {
        assessmentId: selectedAssessment,
        ...data,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/maturity-responses", selectedAssessment] });
    },
  });

  const handleScoreChange = (questionId: string, score: number) => {
    setLocalResponses((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], score, notes: prev[questionId]?.notes || "" },
    }));
  };

  const handleNotesChange = (questionId: string, notes: string) => {
    setLocalResponses((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], notes, score: prev[questionId]?.score || 0 },
    }));
  };

  const handleSaveProgress = async () => {
    const domainScores = calculateDomainScores();
    const overall = Object.values(domainScores).filter((s): s is number => s !== null && s > 0);
    const overallScore =
      overall.length > 0 ? Math.round(overall.reduce((a, b) => a + b, 0) / overall.length) : null;

    await updateAssessmentMutation.mutateAsync({
      ...domainScores,
      overallScore,
      status: "in_progress",
    });

    for (const [questionId, response] of Object.entries(localResponses)) {
      if (response.score > 0) {
        await saveResponseMutation.mutateAsync({
          questionId,
          score: response.score,
          notes: response.notes,
        });
      }
    }
  };

  const handleSubmitAssessment = async () => {
    const domainScores = calculateDomainScores();
    const overall = Object.values(domainScores).filter((s): s is number => s !== null && s > 0);
    const overallScore =
      overall.length > 0 ? Math.round(overall.reduce((a, b) => a + b, 0) / overall.length) : null;

    let overallLevel: string = "ad_hoc";
    if (overallScore) {
      if (overallScore >= 5) overallLevel = "optimized";
      else if (overallScore >= 4) overallLevel = "managed";
      else if (overallScore >= 3) overallLevel = "defined";
      else if (overallScore >= 2) overallLevel = "repeatable";
    }

    await updateAssessmentMutation.mutateAsync({
      ...domainScores,
      overallScore,
      overallLevel,
      status: "completed",
      completedAt: new Date().toISOString(),
    });

    for (const [questionId, response] of Object.entries(localResponses)) {
      if (response.score > 0) {
        await saveResponseMutation.mutateAsync({
          questionId,
          score: response.score,
          notes: response.notes,
        });
      }
    }

    toast({ title: "Assessment submitted", description: "Your maturity assessment completed." });
    setSelectedAssessment(null);
    setLocalResponses({});
  };

  const calculateDomainScores = (): Record<string, number | null> => {
    const scores: Record<string, number | null> = {};

    for (const domain of DOMAINS) {
      const domainQuestions = getQuestionsForDomain(domain.key);
      const domainResponses = domainQuestions
        .map((q) => localResponses[q.id]?.score || 0)
        .filter((s) => s > 0);

      const scoreKey =
        domain.key === "policies_procedures"
          ? "policiesScore"
          : domain.key === "training_awareness"
            ? "trainingScore"
            : domain.key === "monitoring_audit"
              ? "monitoringAuditScore"
              : domain.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase()) + "Score";

      scores[scoreKey] =
        domainResponses.length > 0
          ? Math.round(domainResponses.reduce((a, b) => a + b, 0) / domainResponses.length)
          : null;
    }

    return scores;
  };

  const getQuestionsForDomain = (
    domain: string,
  ): Array<{ id: string; question: string; helpText: string }> => {
    const dbQuestions = questions.filter((q) => q.domain === domain);
    if (dbQuestions.length > 0) {
      return dbQuestions.map((q) => ({
        id: q.id,
        question: q.questionText,
        helpText: q.helpText || "",
      }));
    }
    const defaultQs = DEFAULT_QUESTIONS[domain] || [];
    return defaultQs.map((q, i) => ({
      id: `${domain}-${i}`,
      question: q.question,
      helpText: q.helpText,
    }));
  };

  const calculateProgress = (): number => {
    let answered = 0;
    let total = 0;
    for (const domain of DOMAINS) {
      const qs = getQuestionsForDomain(domain.key);
      total += qs.length;
      answered += qs.filter((q) => (localResponses[q.id]?.score || 0) > 0).length;
    }
    return total > 0 ? Math.round((answered / total) * 100) : 0;
  };

  const getDomainProgress = (domain: string): number => {
    const qs = getQuestionsForDomain(domain);
    if (qs.length === 0) return 0;
    const answered = qs.filter((q) => (localResponses[q.id]?.score || 0) > 0).length;
    return Math.round((answered / qs.length) * 100);
  };

  const getChartData = () => {
    return DOMAINS.map((domain) => {
      const qs = getQuestionsForDomain(domain.key);
      const scores = qs.map((q) => localResponses[q.id]?.score || 0).filter((s) => s > 0);
      const avgScore =
        scores.length > 0
          ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
          : 0;
      return {
        domain: domain.label.split(" ")[0],
        fullName: domain.label,
        score: avgScore,
        fullMark: 5,
      };
    });
  };

  if (assessmentsLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-48" />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>{" "}
      </div>
    );
  }

  if (selectedAssessment) {
    const progress = calculateProgress();
    const chartData = getChartData();

    return (
      <div className="space-y-6">
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go back"
              onClick={() => {
                setSelectedAssessment(null);
                setLocalResponses({});
              }}
            >
              {" "}
              <ArrowLeft className="h-4 w-4" />{" "}
            </Button>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold">Privacy Maturity Assessment</h1>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                {currentAssessment?.assessmentNumber || "New Assessment"}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center gap-3">
            {" "}
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadGapsMutation.mutate()}
              disabled={loadGapsMutation.isPending}
              data-testid="button-show-gap-insights"
            >
              {" "}
              {loadGapsMutation.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Lightbulb className="h-4 w-4 mr-2" />
                  {gapData ? "Refresh Gap Insights" : "Show Gap Insights"}
                </>
              )}
            </Button>{" "}
            <Button
              variant="outline"
              onClick={handleSaveProgress}
              disabled={updateAssessmentMutation.isPending}
              data-testid="button-save-progress"
            >
              {" "}
              <Save className="w-4 h-4 mr-2" /> Save Progress
            </Button>{" "}
            <Button
              onClick={handleSubmitAssessment}
              disabled={progress < 100 || updateAssessmentMutation.isPending}
              data-testid="button-submit-assessment"
            >
              {" "}
              <Send className="w-4 h-4 mr-2" /> Submit Assessment
            </Button>{" "}
          </div>{" "}
        </div>{" "}
        {gapData && (
          <Card className="border-primary/20 bg-primary/5">
            {" "}
            <CardContent className="p-4">
              {" "}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Lightbulb className="h-5 w-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium">Gap Analysis Insights</p>{" "}
                    <p className="text-xs text-muted-foreground">
                      {" "}
                      {gapData.gaps?.length || 0} policy gaps found &bull; Focus on domains with the
                      most gaps to improve maturity scores
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <Link href="/compliance-copilot?tab=gap-analysis">
                  {" "}
                  <Button variant="outline" size="sm" data-testid="button-view-gap-analysis">
                    {" "}
                    View Full Analysis
                  </Button>{" "}
                </Link>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        )}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            {" "}
            <div className="flex-1">
              {" "}
              <CardTitle className="text-base">Overall Progress</CardTitle>{" "}
              <CardDescription>Complete all domains to submit</CardDescription>{" "}
            </div>{" "}
            <div className="text-2xl font-bold">{progress}%</div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Progress value={progress} className="h-2" data-testid="progress-overall" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        {progress > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Domain Scores (Radar)</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="h-64">
                  {" "}
                  <ResponsiveContainer width="100%" height="100%">
                    {" "}
                    <RadarChart data={chartData}>
                      {" "}
                      <PolarGrid stroke="hsl(var(--border))" />{" "}
                      <PolarAngleAxis
                        dataKey="domain"
                        tick={{ fill: "hsl(var(--foreground))", fontSize: 11 }}
                      />{" "}
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 5]}
                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                      />{" "}
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.3}
                      />{" "}
                    </RadarChart>{" "}
                  </ResponsiveContainer>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base">Domain Scores (Bar)</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="h-64">
                  {" "}
                  <ResponsiveContainer width="100%" height="100%">
                    {" "}
                    <BarChart data={chartData} layout="vertical">
                      {" "}
                      <XAxis
                        type="number"
                        domain={[0, 5]}
                        tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                      />{" "}
                      <YAxis
                        dataKey="domain"
                        type="category"
                        width={70}
                        tick={{ fill: "hsl(var(--foreground))", fontSize: 10 }}
                      />{" "}
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const data = payload[0].payload;
                          return (
                            <div className="rounded-md border bg-background p-2 text-sm shadow-sm">
                              {" "}
                              <p className="font-medium">{data.fullName}</p>{" "}
                              <p className="text-muted-foreground">Score: {data.score}/5</p>{" "}
                            </div>
                          );
                        }}
                      />{" "}
                      <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                        {" "}
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getScoreBarColor(entry.score)} />
                        ))}
                      </Bar>{" "}
                    </BarChart>{" "}
                  </ResponsiveContainer>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {" "}
          <ScrollArea className="w-full">
            {" "}
            <TabsList className="inline-flex w-auto min-w-full">
              {" "}
              {DOMAINS.map((domain) => {
                const domainProgress = getDomainProgress(domain.key);
                const Icon = domain.icon;
                return (
                  <TabsTrigger
                    key={domain.key}
                    value={domain.key}
                    className="flex items-center gap-2 whitespace-nowrap"
                    data-testid={`tab-domain-${domain.key}`}
                  >
                    {" "}
                    <Icon className="w-4 h-4" />{" "}
                    <span className="hidden sm:inline">{domain.label}</span>{" "}
                    <span className="sm:hidden">{domain.label.split(" ")[0]}</span>{" "}
                    {domainProgress === 100 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>{" "}
          </ScrollArea>{" "}
          {DOMAINS.map((domain) => (
            <TabsContent key={domain.key} value={domain.key} className="mt-6">
              {" "}
              <div className="space-y-6">
                {" "}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {" "}
                  <div>
                    {" "}
                    <div className="flex flex-wrap items-center gap-2">
                      {" "}
                      <h2 className="text-lg font-semibold">{domain.label}</h2>{" "}
                      {gapData &&
                        (() => {
                          const domainGapCount = getGapCountForDomain(domain.label);
                          return domainGapCount > 0 ? (
                            <Badge
                              variant="destructive"
                              className="text-xs"
                              data-testid={`badge-domain-gaps-${domain.key}`}
                            >
                              {" "}
                              {domainGapCount} gap{domainGapCount > 1 ? "s" : ""}
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-xs bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                            >
                              {" "}
                              No gaps
                            </Badge>
                          );
                        })()}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      Answer each question based on your current state
                    </p>{" "}
                  </div>{" "}
                  <Badge variant="outline">{getDomainProgress(domain.key)}% complete</Badge>{" "}
                </div>{" "}
                {getQuestionsForDomain(domain.key).map((question, qIndex) => {
                  const response = localResponses[question.id] || { score: 0, notes: "" };
                  return (
                    <Card key={question.id}>
                      {" "}
                      <CardHeader>
                        {" "}
                        <CardTitle className="text-base"> Question {qIndex + 1}</CardTitle>{" "}
                        <CardDescription>{question.question}</CardDescription>{" "}
                        {question.helpText && (
                          <p className="text-xs text-muted-foreground mt-1">{question.helpText}</p>
                        )}
                      </CardHeader>{" "}
                      <CardContent className="space-y-4">
                        {" "}
                        <RadioGroup
                          value={response.score.toString()}
                          onValueChange={(val) => handleScoreChange(question.id, parseInt(val))}
                          className="space-y-3"
                        >
                          {" "}
                          {MATURITY_LEVELS.map((level) => (
                            <div key={level.level} className="flex items-start gap-3">
                              {" "}
                              <RadioGroupItem
                                value={level.level.toString()}
                                id={`${question.id}-${level.level}`}
                                data-testid={`radio-score-${question.id}-${level.level}`}
                              />{" "}
                              <Label
                                htmlFor={`${question.id}-${level.level}`}
                                className="flex-1 cursor-pointer"
                              >
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                                      level.level <= 2
                                        ? "bg-red-500/10 text-red-600 dark:text-red-400"
                                        : level.level === 3
                                          ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                    }`}
                                  >
                                    {" "}
                                    {level.level}
                                  </span>{" "}
                                  <span className="font-medium">{level.label}</span>{" "}
                                </div>{" "}
                                <p className="text-sm text-muted-foreground mt-0.5 ml-8">
                                  {" "}
                                  {level.description}
                                </p>{" "}
                              </Label>{" "}
                            </div>
                          ))}
                        </RadioGroup>{" "}
                        <div className="pt-2">
                          {" "}
                          <Label htmlFor={`notes-${question.id}`} className="text-sm font-medium">
                            {" "}
                            Notes (optional)
                          </Label>{" "}
                          <Textarea
                            id={`notes-${question.id}`}
                            placeholder="Add any notes or evidence for this response..."
                            value={response.notes}
                            onChange={(e) => handleNotesChange(question.id, e.target.value)}
                            className="mt-1.5 resize-none"
                            rows={2}
                          />{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>
                  );
                })}
              </div>{" "}
            </TabsContent>
          ))}
        </Tabs>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        {showHeader && (
          <div>
            {" "}
            <h1 className="text-2xl font-bold">Privacy Maturity Assessment</h1>{" "}
            <p className="text-muted-foreground">Self-assess your organization</p>{" "}
          </div>
        )}
        <Button
          onClick={() => createAssessmentMutation.mutate()}
          disabled={createAssessmentMutation.isPending}
          data-testid="button-new-assessment"
        >
          {" "}
          <Plus className="w-4 h-4 mr-2" /> New Assessment
        </Button>{" "}
      </div>{" "}
      {assessments.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            {" "}
            <div className="p-4 rounded-full bg-primary/10 mb-4">
              {" "}
              <Target className="w-8 h-8 text-primary" />{" "}
            </div>{" "}
            <h3 className="text-lg font-semibold mb-2">No Assessments Yet</h3>{" "}
            <p className="text-muted-foreground max-w-md mb-4">
              Start your first privacy maturity assessment to
            </p>{" "}
            <Button
              onClick={() => createAssessmentMutation.mutate()}
              disabled={createAssessmentMutation.isPending}
            >
              {" "}
              <Plus className="w-4 h-4 mr-2" /> Start First Assessment
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {assessments.map((assessment) => (
            <Card
              key={assessment.id}
              className="hover-elevate cursor-pointer"
              onClick={() => setSelectedAssessment(assessment.id)}
              data-testid={`card-assessment-${assessment.id}`}
            >
              {" "}
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                {" "}
                <div className="flex-1">
                  {" "}
                  <CardTitle className="text-base">{assessment.assessmentNumber}</CardTitle>{" "}
                  <CardDescription className="flex items-center gap-1.5 mt-1">
                    {" "}
                    <Calendar className="w-3.5 h-3.5" />{" "}
                    {assessment.assessmentDate
                      ? format(new Date(assessment.assessmentDate), "MMM d, yyyy")
                      : "Not set"}
                  </CardDescription>{" "}
                </div>{" "}
                {getStatusBadge(assessment.status)}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />{" "}
                    <span className="text-sm text-muted-foreground">Overall Score</span>{" "}
                  </div>{" "}
                  <Badge className={getScoreColor(assessment.overallScore)}>
                    {" "}
                    {assessment.overallScore ?? "—"}/5
                  </Badge>{" "}
                </div>{" "}
                {assessment.status === "completed" && assessment.overallScore && (
                  <div className="mt-4">
                    {" "}
                    <Progress value={(assessment.overallScore / 5) * 100} className="h-1.5" />{" "}
                    <p className="text-xs text-muted-foreground mt-1.5 capitalize">
                      {" "}
                      {assessment.overallLevel?.replace(/_/g, " ") || "Unknown"} maturity
                    </p>{" "}
                  </div>
                )}
                {assessment.status !== "completed" && (
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    size="sm"
                    onClick={() =>
                      toast({
                        title: "Assessment Resumed",
                        description: `Continuing${assessment.framework}maturity assessment`,
                      })
                    }
                  >
                    {" "}
                    <FileCheck className="w-4 h-4 mr-2" /> Continue Assessment
                  </Button>
                )}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      )}
      <CrossFeatureLinks
        links={[
          FEATURE_LINKS.controlsLibrary,
          FEATURE_LINKS.riskAssessment,
          FEATURE_LINKS.gapAssessment,
          FEATURE_LINKS.aiCopilot,
          FEATURE_LINKS.policyWorkspace,
        ]}
      />{" "}
    </div>
  );
}

export function MaturityAssessmentTab() {
  return <MaturityAssessmentContent showHeader={false} />;
}

export default function MaturityAssessment() {
  return <MaturityAssessmentContent />;
}
