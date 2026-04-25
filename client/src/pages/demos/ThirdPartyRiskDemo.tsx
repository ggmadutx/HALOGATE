import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  Shield,
  ClipboardCheck,
  BarChart3,
  Activity,
  Play,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  FileText,
  Lock,
  Eye,
  Server,
  Users,
  Globe,
  Loader2,
  RefreshCw,
  Bell,
  FileCheck,
  Upload,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  Calendar,
} from "lucide-react";

interface Vendor {
  id: string;
  name: string;
  industry: string;
  location: string;
  contactEmail: string;
  dataAccess: string[];
  contractValue: string;
  onboardingDate: string;
  status: "pending" | "onboarding" | "assessing" | "scored" | "monitoring";
}

interface Question {
  id: string;
  text: string;
  category: "security" | "privacy" | "business_continuity";
  riskWeight: number;
  answered: boolean;
  answer?: "yes" | "no" | "partial";
}

interface RiskScore {
  overall: number;
  security: number;
  privacy: number;
  businessContinuity: number;
  tier: "critical" | "high" | "medium" | "low";
}

interface Document {
  id: string;
  name: string;
  required: boolean;
  status: "pending" | "uploaded" | "verified" | "rejected";
}

interface MonitoringAlert {
  id: string;
  type: "security" | "compliance" | "financial" | "operational";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  timestamp: string;
  acknowledged: boolean;
}

const vendorData: Vendor = {
  id: "VND-2024-0127",
  name: "CloudPay Solutions",
  industry: "Financial Technology",
  location: "San Francisco, CA",
  contactEmail: "compliance@cloudpay.io",
  dataAccess: ["Customer PII", "Payment Data", "Transaction History"],
  contractValue: "$2.4M annually",
  onboardingDate: new Date().toISOString(),
  status: "pending",
};

const initialQuestions: Question[] = [
  {
    id: "q1",
    text: "Does the vendor maintain SOC 2 Type II certification?",
    category: "security",
    riskWeight: 15,
    answered: false,
  },
  {
    id: "q2",
    text: "Is data encrypted at rest and in transit using industry standards?",
    category: "security",
    riskWeight: 12,
    answered: false,
  },
  {
    id: "q3",
    text: "Does the vendor have a documented incident response plan?",
    category: "security",
    riskWeight: 10,
    answered: false,
  },
  {
    id: "q4",
    text: "Are regular penetration tests conducted by third parties?",
    category: "security",
    riskWeight: 8,
    answered: false,
  },
  {
    id: "q5",
    text: "Does the vendor comply with GDPR and CCPA requirements?",
    category: "privacy",
    riskWeight: 15,
    answered: false,
  },
  {
    id: "q6",
    text: "Is there a Data Processing Agreement (DPA) in place?",
    category: "privacy",
    riskWeight: 10,
    answered: false,
  },
  {
    id: "q7",
    text: "Does the vendor support data subject access requests?",
    category: "privacy",
    riskWeight: 8,
    answered: false,
  },
  {
    id: "q8",
    text: "Does the vendor have a documented business continuity plan?",
    category: "business_continuity",
    riskWeight: 10,
    answered: false,
  },
  {
    id: "q9",
    text: "Is there geographic redundancy for critical systems?",
    category: "business_continuity",
    riskWeight: 7,
    answered: false,
  },
  {
    id: "q10",
    text: "Does the vendor maintain cyber insurance coverage?",
    category: "business_continuity",
    riskWeight: 5,
    answered: false,
  },
];

const initialDocuments: Document[] = [
  { id: "doc1", name: "SOC 2 Type II Report", required: true, status: "pending" },
  { id: "doc2", name: "Information Security Policy", required: true, status: "pending" },
  { id: "doc3", name: "Business Continuity Plan", required: true, status: "pending" },
  { id: "doc4", name: "Data Processing Agreement", required: true, status: "pending" },
  { id: "doc5", name: "Cyber Insurance Certificate", required: false, status: "pending" },
  { id: "doc6", name: "Penetration Test Results", required: false, status: "pending" },
];

const initialAlerts: MonitoringAlert[] = [
  {
    id: "alert1",
    type: "security",
    severity: "medium",
    title: "SSL Certificate Expiring",
    description: "Vendor SSL certificate expires in 30 days",
    timestamp: "2024-12-20T08:30:00Z",
    acknowledged: false,
  },
  {
    id: "alert2",
    type: "compliance",
    severity: "low",
    title: "Annual Review Due",
    description: "Scheduled compliance review due in 45 days",
    timestamp: "2024-12-19T14:15:00Z",
    acknowledged: false,
  },
  {
    id: "alert3",
    type: "financial",
    severity: "low",
    title: "Contract Renewal",
    description: "Contract renewal discussion scheduled for Q1 2025",
    timestamp: "2024-12-18T10:00:00Z",
    acknowledged: true,
  },
];

export default function ThirdPartyRiskDemo() {
  const [activePhase, setActivePhase] = useState<
    "onboarding" | "assessment" | "scoring" | "monitoring"
  >("onboarding");
  const [vendor, setVendor] = useState<Vendor>(vendorData);
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [documents, setDocuments] = useState<Document[]>(initialDocuments);
  const [alerts, setAlerts] = useState<MonitoringAlert[]>(initialAlerts);
  const [riskScore, setRiskScore] = useState<RiskScore | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scoringProgress, setScoringProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const phases = [
    { id: "onboarding", label: "Onboarding", icon: Building2 },
    { id: "assessment", label: "Assessment", icon: ClipboardCheck },
    { id: "scoring", label: "Scoring", icon: BarChart3 },
    { id: "monitoring", label: "Monitoring", icon: Activity },
  ];

  const handleStartOnboarding = async () => {
    setIsProcessing(true);
    addLog(`Starting vendor onboarding for ${vendor.name}...`);

    await new Promise((r) => setTimeout(r, 800));
    setVendor((prev) => ({ ...prev, status: "onboarding" }));
    addLog("Vendor profile created successfully");
    addLog(`Industry: ${vendor.industry}`);
    addLog(`Data Access: ${vendor.dataAccess.join(", ")}`);

    await new Promise((r) => setTimeout(r, 500));
    addLog("Due diligence document checklist generated");

    setIsProcessing(false);
    toast({
      title: "Vendor Onboarding Started",
      description: `${vendor.name}has been added to the system`,
    });
  };

  const handleUploadDocument = async (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    addLog(`Uploading ${doc.name}...`);
    setDocuments((prev) => prev.map((d) => (d.id === docId ? { ...d, status: "uploaded" } : d)));

    await new Promise((r) => setTimeout(r, 600));

    setDocuments((prev) => prev.map((d) => (d.id === docId ? { ...d, status: "verified" } : d)));
    addLog(`${doc.name} verified successfully`);
  };

  const handleProceedToAssessment = () => {
    const requiredDocs = documents.filter((d) => d.required);
    const verifiedRequired = requiredDocs.filter((d) => d.status === "verified");

    if (verifiedRequired.length < requiredDocs.length) {
      toast({
        title: "Documents Required",
        description: "Please upload all required documents before proceeding",
        variant: "destructive",
      });
      return;
    }

    setActivePhase("assessment");
    setVendor((prev) => ({ ...prev, status: "assessing" }));
    addLog("Proceeding to risk assessment questionnaire");
    addLog(`${questions.length} questions across 3 categories`);
  };

  const handleAnswerQuestion = async (questionId: string, answer: "yes" | "no" | "partial") => {
    const question = questions.find((q) => q.id === questionId);
    if (!question) return;

    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, answered: true, answer } : q)),
    );

    const answerText = answer.toUpperCase();
    addLog(`Q: "${question.text.substring(0, 50)}..." - ${answerText}`);
  };

  const handleRunScoring = async () => {
    const unanswered = questions.filter((q) => !q.answered);
    if (unanswered.length > 0) {
      toast({
        title: "Incomplete Assessment",
        description: `Please answer all${unanswered.length}remaining questions`,
        variant: "destructive",
      });
      return;
    }

    setActivePhase("scoring");
    setIsProcessing(true);
    setScoringProgress(0);
    addLog("Initiating risk scoring algorithm...");

    for (let progress = 0; progress <= 30; progress += 10) {
      await new Promise((r) => setTimeout(r, 150));
      setScoringProgress(progress);
    }
    addLog("Analyzing security responses...");

    for (let progress = 30; progress <= 60; progress += 10) {
      await new Promise((r) => setTimeout(r, 150));
      setScoringProgress(progress);
    }
    addLog("Evaluating privacy compliance...");

    for (let progress = 60; progress <= 90; progress += 10) {
      await new Promise((r) => setTimeout(r, 150));
      setScoringProgress(progress);
    }
    addLog("Assessing business continuity...");

    await new Promise((r) => setTimeout(r, 200));
    setScoringProgress(100);

    const securityQuestions = questions.filter((q) => q.category === "security");
    const privacyQuestions = questions.filter((q) => q.category === "privacy");
    const bcQuestions = questions.filter((q) => q.category === "business_continuity");

    const calculateCategoryScore = (qs: Question[]) => {
      const totalWeight = qs.reduce((acc, q) => acc + q.riskWeight, 0);
      const earnedWeight = qs.reduce((acc, q) => {
        const multiplier = q.answer === "yes" ? 1 : q.answer === "partial" ? 0.5 : 0;
        return acc + q.riskWeight * multiplier;
      }, 0);
      return Math.round((earnedWeight / totalWeight) * 100);
    };

    const securityScore = calculateCategoryScore(securityQuestions);
    const privacyScore = calculateCategoryScore(privacyQuestions);
    const bcScore = calculateCategoryScore(bcQuestions);
    const overallScore = Math.round(securityScore * 0.4 + privacyScore * 0.35 + bcScore * 0.25);

    let tier: "critical" | "high" | "medium" | "low";
    if (overallScore < 40) tier = "critical";
    else if (overallScore < 60) tier = "high";
    else if (overallScore < 80) tier = "medium";
    else tier = "low";

    setRiskScore({
      overall: overallScore,
      security: securityScore,
      privacy: privacyScore,
      businessContinuity: bcScore,
      tier,
    });

    setVendor((prev) => ({ ...prev, status: "scored" }));
    setIsProcessing(false);
    addLog(`Risk scoring complete: ${overallScore}% (${tier.toUpperCase()} risk)`);

    toast({
      title: "Risk Score Calculated",
      description: `${vendor.name}assigned${tier.toUpperCase()}risk tier`,
    });
  };

  const handleStartMonitoring = () => {
    setActivePhase("monitoring");
    setVendor((prev) => ({ ...prev, status: "monitoring" }));
    addLog("Vendor moved to continuous monitoring");
    addLog("Automated alerts configured");
    addLog("Next scheduled review: 90 days");
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)));
    const alert = alerts.find((a) => a.id === alertId);
    if (alert) {
      addLog(`Alert acknowledged: ${alert.title}`);
    }
  };

  const handleReset = () => {
    setActivePhase("onboarding");
    setVendor(vendorData);
    setQuestions(initialQuestions);
    setDocuments(initialDocuments);
    setAlerts(initialAlerts);
    setRiskScore(null);
    setIsProcessing(false);
    setScoringProgress(0);
    setLogs([]);
    toast({
      title: "Demo Reset",
      description: "The demo has been reset to its initial state.",
    });
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "critical":
        return (
          <Badge variant="destructive" data-testid="badge-tier-critical">
            <XCircle className="h-3 w-3 mr-1" /> Critical Risk
          </Badge>
        );
      case "high":
        return (
          <Badge className="bg-orange-500 dark:bg-orange-600" data-testid="badge-tier-high">
            <AlertTriangle className="h-3 w-3 mr-1" /> High Risk
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-500 dark:bg-yellow-600" data-testid="badge-tier-medium">
            <AlertCircle className="h-3 w-3 mr-1" /> Medium Risk
          </Badge>
        );
      case "low":
        return (
          <Badge className="bg-green-600" data-testid="badge-tier-low">
            <CheckCircle2 className="h-3 w-3 mr-1" /> Low Risk
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" /> Pending
          </Badge>
        );
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critical</Badge>;
      case "high":
        return <Badge className="bg-orange-500 dark:bg-orange-600">High</Badge>;
      case "medium":
        return <Badge className="bg-yellow-500 dark:bg-yellow-600">Medium</Badge>;
      case "low":
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getDocStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "uploaded":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Upload className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "security":
        return <Shield className="h-4 w-4" />;
      case "privacy":
        return <Eye className="h-4 w-4" />;
      case "business_continuity":
        return <Server className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const answeredCount = questions.filter((q) => q.answered).length;
  const verifiedDocsCount = documents.filter((d) => d.status === "verified").length;
  const requiredDocsCount = documents.filter((d) => d.required).length;
  const verifiedRequiredCount = documents.filter(
    (d) => d.required && d.status === "verified",
  ).length;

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
          <div className="flex flex-wrap items-center justify-between gap-4">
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
                <h1 className="text-2xl font-semibold" data-testid="text-page-title">
                  Third-Party Risk Assessment
                </h1>{" "}
                <p className="text-muted-foreground">Interactive demo: Vendor onboarding</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Activity className="h-3 w-3 mr-1" /> Demo Mode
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
        <Card className="mb-6">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex flex-wrap items-center justify-between gap-4">
              {" "}
              {phases.map((phase, index) => {
                const Icon = phase.icon;
                const isActive = activePhase === phase.id;
                const isCompleted = phases.findIndex((p) => p.id === activePhase) > index;

                return (
                  <div key={phase.id} className="flex items-center gap-2">
                    {" "}
                    {index > 0 && <ArrowRight className="h-4 w-4 text-muted-foreground mx-2" />}
                    <div
                      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : isCompleted
                            ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                            : "bg-muted text-muted-foreground"
                      }`}
                      data-testid={`phase-${phase.id}`}
                    >
                      {" "}
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                      <span className="font-medium">{phase.label}</span>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {activePhase === "onboarding" && (
              <>
                {" "}
                <Card data-testid="card-vendor-profile">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Building2 className="h-5 w-5" /> Vendor Profile
                    </CardTitle>{" "}
                    <CardDescription>New vendor awaiting onboarding</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Vendor Name</p>{" "}
                        <p className="font-medium" data-testid="text-vendor-name">
                          {vendor.name}
                        </p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Industry</p>{" "}
                        <p className="font-medium" data-testid="text-vendor-industry">
                          {vendor.industry}
                        </p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Location</p>{" "}
                        <p className="font-medium">{vendor.location}</p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Contract Value</p>{" "}
                        <p className="font-medium">{vendor.contractValue}</p>{" "}
                      </div>{" "}
                      <div className="col-span-2">
                        {" "}
                        <p className="text-sm text-muted-foreground mb-2">
                          Data Access Required
                        </p>{" "}
                        <div className="flex flex-wrap gap-2">
                          {" "}
                          {vendor.dataAccess.map((access, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              data-testid={`badge-data-access-${idx}`}
                            >
                              {" "}
                              <Lock className="h-3 w-3 mr-1" /> {access}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {vendor.status === "pending" && (
                      <Button
                        className="mt-6 w-full"
                        onClick={handleStartOnboarding}
                        disabled={isProcessing}
                        data-testid="button-start-onboarding"
                      >
                        {" "}
                        {isProcessing ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4 mr-2" />
                        )}
                        Start Vendor Onboarding
                      </Button>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                {vendor.status === "onboarding" && (
                  <Card data-testid="card-due-diligence">
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <FileCheck className="h-5 w-5" /> Due Diligence Documents
                      </CardTitle>{" "}
                      <CardDescription>
                        {" "}
                        {verifiedRequiredCount}/{requiredDocsCount} required documents verified
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="space-y-3">
                        {" "}
                        {documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50"
                            data-testid={`doc-row-${doc.id}`}
                          >
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              {getDocStatusIcon(doc.status)}
                              <div>
                                {" "}
                                <p className="font-medium text-sm">{doc.name}</p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  {doc.required ? "Required" : "Optional"}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            {doc.status === "pending" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUploadDocument(doc.id)}
                                data-testid={`button-upload-${doc.id}`}
                              >
                                {" "}
                                <Upload className="h-3 w-3 mr-1" /> Upload
                              </Button>
                            )}
                            {doc.status === "verified" && (
                              <Badge variant="default" className="bg-green-600">
                                Verified
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>{" "}
                      <Button
                        className="mt-6 w-full"
                        onClick={handleProceedToAssessment}
                        disabled={verifiedRequiredCount < requiredDocsCount}
                        data-testid="button-proceed-assessment"
                      >
                        {" "}
                        <ArrowRight className="h-4 w-4 mr-2" /> Proceed to Risk Assessment
                      </Button>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </>
            )}
            {activePhase === "assessment" && (
              <Card data-testid="card-questionnaire">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <ClipboardCheck className="h-5 w-5" /> Risk Assessment Questionnaire
                  </CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {answeredCount}/{questions.length} questions answered
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Progress
                    value={(answeredCount / questions.length) * 100}
                    className="mb-6"
                  />{" "}
                  <div className="space-y-4">
                    {" "}
                    {questions.map((question, idx) => (
                      <div
                        key={question.id}
                        className={`p-4 rounded-md border ${
                          question.answered ? "bg-muted/30" : "bg-card"
                        }`}
                        data-testid={`question-${question.id}`}
                      >
                        {" "}
                        <div className="flex items-start gap-3 mb-3">
                          {" "}
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium">
                            {" "}
                            {idx + 1}
                          </div>{" "}
                          <div className="flex-1">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              {getCategoryIcon(question.category)}
                              <Badge variant="outline">
                                {" "}
                                {question.category.replace("_", " ").toUpperCase()}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="font-medium">{question.text}</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        {!question.answered ? (
                          <div className="flex gap-2 ml-9">
                            {" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAnswerQuestion(question.id, "yes")}
                              data-testid={`button-answer-yes-${question.id}`}
                            >
                              {" "}
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Yes
                            </Button>{" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAnswerQuestion(question.id, "partial")}
                              data-testid={`button-answer-partial-${question.id}`}
                            >
                              {" "}
                              <AlertCircle className="h-3 w-3 mr-1" /> Partial
                            </Button>{" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAnswerQuestion(question.id, "no")}
                              data-testid={`button-answer-no-${question.id}`}
                            >
                              {" "}
                              <XCircle className="h-3 w-3 mr-1" /> No
                            </Button>{" "}
                          </div>
                        ) : (
                          <div className="ml-9">
                            {" "}
                            <Badge
                              variant={
                                question.answer === "yes"
                                  ? "default"
                                  : question.answer === "partial"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {" "}
                              {question.answer?.toUpperCase()}
                            </Badge>{" "}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>{" "}
                  <Button
                    className="mt-6 w-full"
                    onClick={handleRunScoring}
                    disabled={answeredCount < questions.length}
                    data-testid="button-run-scoring"
                  >
                    {" "}
                    <BarChart3 className="h-4 w-4 mr-2" /> Calculate Risk Score
                  </Button>{" "}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "scoring" && (
              <Card data-testid="card-risk-score">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <BarChart3 className="h-5 w-5" /> Risk Score Analysis
                  </CardTitle>{" "}
                  <CardDescription>vendor risk evaluation</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {isProcessing ? (
                    <div className="space-y-4">
                      {" "}
                      <p className="text-center text-muted-foreground">
                        Calculating risk score...
                      </p>{" "}
                      <Progress value={scoringProgress} data-testid="progress-scoring" />{" "}
                    </div>
                  ) : riskScore ? (
                    <div className="space-y-6">
                      {" "}
                      <div className="text-center p-6 rounded-lg bg-muted/50">
                        {" "}
                        <p className="text-sm text-muted-foreground mb-2">
                          Overall Risk Score
                        </p>{" "}
                        <p className="text-5xl font-bold mb-3" data-testid="text-overall-score">
                          {" "}
                          {riskScore.overall}%
                        </p>{" "}
                        {getTierBadge(riskScore.tier)}
                      </div>{" "}
                      <div className="grid grid-cols-3 gap-4">
                        {" "}
                        <div className="p-4 rounded-md bg-muted/30 text-center">
                          {" "}
                          <Shield className="h-5 w-5 mx-auto mb-2 text-blue-500" />{" "}
                          <p className="text-xs text-muted-foreground">Security</p>{" "}
                          <p className="text-xl font-semibold" data-testid="text-security-score">
                            {riskScore.security}%
                          </p>{" "}
                        </div>{" "}
                        <div className="p-4 rounded-md bg-muted/30 text-center">
                          {" "}
                          <Eye className="h-5 w-5 mx-auto mb-2 text-purple-500" />{" "}
                          <p className="text-xs text-muted-foreground">Privacy</p>{" "}
                          <p className="text-xl font-semibold" data-testid="text-privacy-score">
                            {riskScore.privacy}%
                          </p>{" "}
                        </div>{" "}
                        <div className="p-4 rounded-md bg-muted/30 text-center">
                          {" "}
                          <Server className="h-5 w-5 mx-auto mb-2 text-green-500" />{" "}
                          <p className="text-xs text-muted-foreground">Business Continuity</p>{" "}
                          <p className="text-xl font-semibold" data-testid="text-bc-score">
                            {riskScore.businessContinuity}%
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <div className="flex items-center justify-between text-sm">
                          {" "}
                          <span>Security (40% weight)</span> <span>{riskScore.security}%</span>{" "}
                        </div>{" "}
                        <Progress value={riskScore.security} className="h-2" />{" "}
                        <div className="flex items-center justify-between text-sm mt-4">
                          {" "}
                          <span>Privacy (35% weight)</span> <span>{riskScore.privacy}%</span>{" "}
                        </div>{" "}
                        <Progress value={riskScore.privacy} className="h-2" />{" "}
                        <div className="flex items-center justify-between text-sm mt-4">
                          {" "}
                          <span>Business Continuity (25% weight)</span>{" "}
                          <span>{riskScore.businessContinuity}%</span>{" "}
                        </div>{" "}
                        <Progress value={riskScore.businessContinuity} className="h-2" />{" "}
                      </div>{" "}
                      <Button
                        className="w-full"
                        onClick={handleStartMonitoring}
                        data-testid="button-start-monitoring"
                      >
                        {" "}
                        <Activity className="h-4 w-4 mr-2" /> Start Continuous Monitoring
                      </Button>{" "}
                    </div>
                  ) : null}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "monitoring" && (
              <>
                {" "}
                <Card data-testid="card-monitoring-dashboard">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Activity className="h-5 w-5" /> Continuous Monitoring Dashboard
                    </CardTitle>{" "}
                    <CardDescription>Real-time vendor risk monitoring</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      {" "}
                      <div className="p-4 rounded-md bg-muted/30 text-center">
                        {" "}
                        <p className="text-2xl font-bold" data-testid="text-days-monitored">
                          45
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">Days Monitored</p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted/30 text-center">
                        {" "}
                        <p
                          className="text-2xl font-bold text-green-600"
                          data-testid="text-compliance-status"
                        >
                          98%
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">Compliance Rate</p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted/30 text-center">
                        {" "}
                        <p className="text-2xl font-bold" data-testid="text-incidents-count">
                          0
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">Incidents</p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-md bg-muted/30 text-center">
                        {" "}
                        <p className="text-2xl font-bold">45</p>{" "}
                        <p className="text-xs text-muted-foreground">Days to Review</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    {riskScore && (
                      <div className="flex items-center justify-between p-4 rounded-md bg-muted/50">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <Building2 className="h-5 w-5" />{" "}
                          <div>
                            {" "}
                            <p className="font-medium">{vendor.name}</p>{" "}
                            <p className="text-sm text-muted-foreground">{vendor.industry}</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-4">
                          {" "}
                          <div className="text-right">
                            {" "}
                            <p className="text-sm text-muted-foreground">Risk Score</p>{" "}
                            <p className="font-semibold">{riskScore.overall}%</p>{" "}
                          </div>{" "}
                          {getTierBadge(riskScore.tier)}
                        </div>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-alerts">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Bell className="h-5 w-5" /> Monitoring Alerts
                    </CardTitle>{" "}
                    <CardDescription>
                      {" "}
                      {alerts.filter((a) => !a.acknowledged).length} unacknowledged alerts
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {alerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`flex items-start justify-between gap-4 p-4 rounded-md ${
                            alert.acknowledged ? "bg-muted/30" : "bg-muted/50"
                          }`}
                          data-testid={`alert-${alert.id}`}
                        >
                          {" "}
                          <div className="flex items-start gap-3">
                            {" "}
                            <AlertTriangle
                              className={`h-5 w-5 mt-0.5 ${
                                alert.severity === "critical"
                                  ? "text-red-500"
                                  : alert.severity === "high"
                                    ? "text-orange-500"
                                    : alert.severity === "medium"
                                      ? "text-yellow-500"
                                      : "text-muted-foreground"
                              }`}
                            />{" "}
                            <div>
                              {" "}
                              <div className="flex items-center gap-2 mb-1">
                                {" "}
                                <p className="font-medium">{alert.title}</p>{" "}
                                {getSeverityBadge(alert.severity)}
                              </div>{" "}
                              <p className="text-sm text-muted-foreground">{alert.description}</p>{" "}
                              <p className="text-xs text-muted-foreground mt-1">
                                {" "}
                                {new Date(alert.timestamp).toLocaleDateString()}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          {!alert.acknowledged && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAcknowledgeAlert(alert.id)}
                              data-testid={`button-acknowledge-${alert.id}`}
                            >
                              {" "}
                              Acknowledge
                            </Button>
                          )}
                          {alert.acknowledged && <Badge variant="outline">Acknowledged</Badge>}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card data-testid="card-vendor-summary">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Vendor Summary</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Building2 className="h-8 w-8 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">{vendor.name}</p>{" "}
                      <p className="text-sm text-muted-foreground">{vendor.id}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="pt-4 border-t space-y-2">
                    {" "}
                    <div className="flex items-center justify-between gap-4 text-sm">
                      {" "}
                      <span className="text-muted-foreground">Status</span>{" "}
                      <Badge
                        variant={
                          vendor.status === "monitoring"
                            ? "default"
                            : vendor.status === "scored"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {" "}
                        {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between gap-4 text-sm">
                      {" "}
                      <span className="text-muted-foreground">Documents</span>{" "}
                      <span>
                        {verifiedDocsCount}/{documents.length}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between gap-4 text-sm">
                      {" "}
                      <span className="text-muted-foreground">Assessment</span>{" "}
                      <span>
                        {answeredCount}/{questions.length}
                      </span>{" "}
                    </div>{" "}
                    {riskScore && (
                      <div className="flex items-center justify-between gap-4 text-sm">
                        {" "}
                        <span className="text-muted-foreground">Risk Tier</span>{" "}
                        {getTierBadge(riskScore.tier)}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-activity-log">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Clock className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-64">
                  {" "}
                  {logs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      {" "}
                      No activity yet. Start vendor onboarding to begin.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {" "}
                      {logs.map((log, idx) => (
                        <p
                          key={idx}
                          className="text-xs font-mono text-muted-foreground"
                          data-testid={`log-entry-${idx}`}
                        >
                          {" "}
                          {log}
                        </p>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Globe className="h-4 w-4" /> Quick Stats
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Users className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm">Data Subjects</span>{" "}
                    </div>{" "}
                    <span className="font-medium">125K+</span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm">Jurisdictions</span>{" "}
                    </div>{" "}
                    <span className="font-medium">12</span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Shield className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-sm">Controls Mapped</span>{" "}
                    </div>{" "}
                    <span className="font-medium">86</span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
