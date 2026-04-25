import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import {
  Shield,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Users,
  Server,
  Database,
  Lock,
  FileCheck,
  AlertCircle,
  Building2,
  GraduationCap,
  Clock,
  Target,
  TrendingUp,
  Lightbulb,
  Cloud,
  Code,
  Eye,
  HardDrive,
  KeyRound,
  Zap,
} from "lucide-react";

interface SecurityDomain {
  id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  weight: number;
  questions: SecurityQuestion[];
}

interface SecurityQuestion {
  id: string;
  domainId: string;
  question: string;
  description: string;
  order: number;
  controlMapping: string[];
}

interface AssessmentResponse {
  questionId: string;
  maturityLevel: "none" | "partial" | "implemented" | "managed" | "optimized";
  notes?: string;
}

interface SecurityAssessmentResult {
  id: string;
  overallScore: number;
  posture: "nascent" | "developing" | "ready";
  domainScores: Record<string, { score: number; posture: string }>;
  recommendations: Array<{
    domain: string;
    recommendation: string;
    priority: string;
  }>;
}

interface SecurityAssessmentStepProps {
  orgProfileId: string;
  onComplete: (result: SecurityAssessmentResult) => void;
  onSkip?: () => void;
  isOnboarding?: boolean;
}

const MATURITY_LEVELS = [
  { value: "none", label: "Not Started", score: 0, color: "text-destructive" },
  { value: "partial", label: "Partial", score: 25, color: "text-amber-500" },
  { value: "implemented", label: "Implemented", score: 50, color: "text-yellow-500" },
  { value: "managed", label: "Managed", score: 75, color: "text-blue-500" },
  { value: "optimized", label: "Optimized", score: 100, color: "text-green-500" },
];

const DOMAIN_ICONS: Record<string, typeof Shield> = {
  "dom-iam": KeyRound,
  "dom-asset": HardDrive,
  "dom-infra": Cloud,
  "dom-app": Code,
  "dom-data": Lock,
  "dom-incident": AlertCircle,
  "dom-vendor": Building2,
  "dom-governance": GraduationCap,
  "dom-physical": Server,
  "dom-privacy": Eye,
};

export function SecurityAssessmentStep({
  orgProfileId,
  onComplete,
  onSkip,
  isOnboarding = true,
}: SecurityAssessmentStepProps) {
  const [currentDomainIndex, setCurrentDomainIndex] = useState(0);
  const [responses, setResponses] = useState<AssessmentResponse[]>([]);

  const { data: domains, isLoading: domainsLoading } = useQuery<SecurityDomain[]>({
    queryKey: ["/api/security-assessment/domains"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: {
      orgProfileId: string;
      responses: AssessmentResponse[];
      isOnboarding: boolean;
    }) => {
      const response = await apiRequest("POST", "/api/security-assessment/submit", data);
      const result = await response.json();
      return result as { message: string; assessment: SecurityAssessmentResult };
    },
    onSuccess: (data) => {
      onComplete(data.assessment);
    },
  });

  const currentDomain = domains?.[currentDomainIndex];
  const totalDomains = domains?.length || 0;
  const domainProgressPercent =
    totalDomains > 0 ? ((currentDomainIndex + 1) / totalDomains) * 100 : 0;

  // Calculate total questions and answered questions for progress display
  const totalQuestions = domains?.reduce((acc, d) => acc + d.questions.length, 0) || 0;
  const answeredQuestions = responses.length;
  const questionProgressPercent =
    totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  const getResponseForQuestion = (questionId: string) => {
    return responses.find((r) => r.questionId === questionId);
  };

  const setResponseForQuestion = (
    questionId: string,
    maturityLevel: AssessmentResponse["maturityLevel"],
  ) => {
    setResponses((prev) => {
      const existing = prev.findIndex((r) => r.questionId === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], maturityLevel };
        return updated;
      }
      return [...prev, { questionId, maturityLevel }];
    });
  };

  const allQuestionsAnswered = currentDomain?.questions.every((q) => getResponseForQuestion(q.id));
  const allAssessmentComplete = answeredQuestions === totalQuestions && totalQuestions > 0;

  const handleQuickStart = () => {
    if (!domains) return;
    const allResponses: AssessmentResponse[] = [];
    domains.forEach((domain) => {
      domain.questions.forEach((question) => {
        allResponses.push({ questionId: question.id, maturityLevel: "partial" });
      });
    });
    setResponses(allResponses);
    setCurrentDomainIndex(totalDomains - 1);
  };

  const handleNext = () => {
    if (currentDomainIndex < totalDomains - 1) {
      setCurrentDomainIndex(currentDomainIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentDomainIndex > 0) {
      setCurrentDomainIndex(currentDomainIndex - 1);
    }
  };

  const handleSubmit = () => {
    submitMutation.mutate({
      orgProfileId,
      responses,
      isOnboarding,
    });
  };

  const getPostureColor = (posture: string) => {
    switch (posture) {
      case "ready":
        return "bg-green-500/10 text-green-500 border-green-500/30";
      case "developing":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "nascent":
        return "bg-red-500/10 text-red-500 border-red-500/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (domainsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading security assessment...</p>
      </div>
    );
  }

  if (!domains || domains.length === 0) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Assessment Unavailable</AlertTitle>
        <AlertDescription>
          Unable to load security assessment domains. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const DomainIcon = currentDomain ? DOMAIN_ICONS[currentDomain.id] || Shield : Shield;

  return (
    <div className="space-y-6">
      {/* Value Preview Banner - Shows what users unlock */}
      <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-shrink-0 p-3 rounded-full bg-primary/10">
              <Lightbulb className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-1">
                Complete to Unlock Your Personalized Security Roadmap
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>~5 minutes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  <span>Prioritized gap remediation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  <span>Accurate compliance metrics</span>
                </div>
              </div>
            </div>
            {answeredQuestions === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleQuickStart}
                data-testid="button-quick-start"
                className="flex-shrink-0"
              >
                <Zap className="w-4 h-4 mr-1" />
                Quick Start
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress Section */}
      <div className="space-y-3">
        {/* Overall Question Progress */}
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">{answeredQuestions}</span> of{" "}
            {totalQuestions} questions answered
          </span>
          <Badge variant={allAssessmentComplete ? "default" : "secondary"} className="text-xs">
            {Math.round(questionProgressPercent)}% Complete
          </Badge>
        </div>
        <Progress value={questionProgressPercent} className="h-2" />

        {/* Domain Progress */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Domain {currentDomainIndex + 1} of {totalDomains}
            </Badge>
          </div>
          <div className="flex gap-1">
            {domains.map((domain, idx) => {
              const domainAnswered = domain.questions.every((q) => getResponseForQuestion(q.id));
              return (
                <div
                  key={domain.id}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    idx === currentDomainIndex
                      ? "bg-primary"
                      : domainAnswered
                        ? "bg-green-500"
                        : "bg-muted-foreground/30"
                  }`}
                  title={domain.name}
                />
              );
            })}
          </div>
        </div>
      </div>

      {currentDomain && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 pb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <DomainIcon className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg">{currentDomain.name}</CardTitle>
              <CardDescription>{currentDomain.description}</CardDescription>
            </div>
            {currentDomain.questions.every((q) => getResponseForQuestion(q.id)) && (
              <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Complete
              </Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {currentDomain.questions.map((question, idx) => {
              const response = getResponseForQuestion(question.id);
              return (
                <div key={question.id} className="space-y-3 p-4 rounded-lg bg-muted/30">
                  <div className="flex items-start gap-2">
                    <span
                      className={`flex-shrink-0 w-6 h-6 rounded-full text-sm flex items-center justify-center font-medium ${
                        response ? "bg-green-500/20 text-green-600" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {response ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </span>
                    <div className="space-y-1 flex-1">
                      <p className="font-medium">{question.question}</p>
                      {question.description && (
                        <p className="text-sm text-muted-foreground">{question.description}</p>
                      )}
                    </div>
                  </div>

                  <RadioGroup
                    value={response?.maturityLevel || ""}
                    onValueChange={(value) =>
                      setResponseForQuestion(
                        question.id,
                        value as AssessmentResponse["maturityLevel"],
                      )
                    }
                    className="grid grid-cols-5 gap-2 mt-3"
                  >
                    {MATURITY_LEVELS.map((level) => (
                      <div key={level.value}>
                        <RadioGroupItem
                          value={level.value}
                          id={`${question.id}-${level.value}`}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={`${question.id}-${level.value}`}
                          className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-2 cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 hover-elevate"
                          data-testid={`radio-${question.id}-${level.value}`}
                        >
                          <span className={`text-xs font-medium ${level.color}`}>
                            {level.label}
                          </span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>

                  {question.controlMapping && question.controlMapping.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {question.controlMapping.slice(0, 3).map((control) => (
                        <Badge key={control} variant="secondary" className="text-xs">
                          {control}
                        </Badge>
                      ))}
                      {question.controlMapping.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{question.controlMapping.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between gap-4 pt-4">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentDomainIndex === 0}
          data-testid="button-prev-domain"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>

        <div className="flex gap-2">
          {currentDomainIndex < totalDomains - 1 ? (
            <Button
              onClick={handleNext}
              disabled={!allQuestionsAnswered}
              data-testid="button-next-domain"
            >
              Next Domain
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!allAssessmentComplete || submitMutation.isPending}
              data-testid="button-submit-assessment"
              className="min-w-[200px]"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Your Roadmap...
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Complete & View Roadmap
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Bottom encouragement text */}
      <div className="text-center text-sm text-muted-foreground space-y-1">
        <p>Your answers directly shape your personalized compliance priorities and action items.</p>
        <p className="text-xs">Assessment results inform your roadmap for 6 months.</p>
      </div>
    </div>
  );
}

export function SecurityAssessmentSummaryCard({ orgProfileId }: { orgProfileId: string }) {
  const { data: assessment, isLoading } = useQuery<SecurityAssessmentResult>({
    queryKey: ["/api/security-assessment", orgProfileId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/security-assessment/${orgProfileId}`);
      return response as unknown as SecurityAssessmentResult;
    },
    enabled: !!orgProfileId,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Baseline Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!assessment) {
    return (
      <Card className="border-dashed border-amber-300 dark:border-amber-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Security Assessment Pending
          </CardTitle>
          <CardDescription>
            Complete your security baseline assessment to receive personalized compliance
            recommendations.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Security Baseline Assessment
        </CardTitle>
        <CardDescription>Your organization's security posture across 8 domains</CardDescription>
      </CardHeader>
      <CardContent>
        <SecurityAssessmentSummary result={assessment} />
      </CardContent>
    </Card>
  );
}

export function SecurityAssessmentSummary({ result }: { result: SecurityAssessmentResult }) {
  const getPostureBadge = (posture: string) => {
    switch (posture) {
      case "ready":
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
            Compliance Ready
          </Badge>
        );
      case "developing":
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
            Developing
          </Badge>
        );
      case "nascent":
        return <Badge className="bg-red-500/10 text-red-500 border-red-500/30">Nascent</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
          <span className="text-3xl font-bold text-primary">{result.overallScore}</span>
        </div>
        <h3 className="text-xl font-semibold mb-2">Security Baseline Score</h3>
        {getPostureBadge(result.posture)}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(result.domainScores).map(([domain, data]) => (
          <Card key={domain} className="p-3">
            <div className="text-sm text-muted-foreground capitalize">
              {domain.replace(/_/g, " ")}
            </div>
            <div className="text-lg font-semibold">{data.score}</div>
          </Card>
        ))}
      </div>

      {result.recommendations && result.recommendations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Top Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.recommendations.slice(0, 5).map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm">
                <Badge variant="outline" className="flex-shrink-0">
                  {rec.priority}
                </Badge>
                <span>{rec.recommendation}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
