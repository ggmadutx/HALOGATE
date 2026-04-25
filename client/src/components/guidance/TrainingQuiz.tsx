import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  CheckCircle2,
  XCircle,
  Trophy,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  Loader2,
} from "lucide-react";

interface QuizOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  order: number;
}

interface GradedAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string;
}

interface QuizSubmitResult {
  attemptId: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  passingScore: number;
  gradedAnswers: GradedAnswer[];
}

interface AnswerEntry {
  questionId: string;
  selectedOptionId: string;
}

interface TrainingQuizProps {
  moduleId: string;
  onComplete: () => void;
  onClose: () => void;
}

export default function TrainingQuiz({ moduleId, onComplete, onClose }: TrainingQuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<QuizSubmitResult | null>(null);

  const {
    data: questions,
    isLoading,
    error,
  } = useQuery<QuizQuestion[]>({
    queryKey: ["/api/training/quiz", moduleId],
  });

  const submitMutation = useMutation({
    mutationFn: async (answerList: AnswerEntry[]) => {
      const res = await apiRequest("POST", `/api/training/quiz/${moduleId}/submit`, {
        answers: answerList,
      });
      return res.json();
    },
    onSuccess: (data: QuizSubmitResult) => {
      setQuizResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/training/progress"] });
      if (data.passed) {
        onComplete();
      }
    },
  });

  const handleAnswerSelect = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleNext = () => {
    if (questions && currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (!questions) return;
    const answerList: AnswerEntry[] = questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: answers[q.id] || "",
    }));
    submitMutation.mutate(answerList);
  };

  const handleRetake = () => {
    setQuizResult(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto" data-testid="quiz-loading">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error || !questions) {
    return (
      <Card className="w-full max-w-2xl mx-auto" data-testid="quiz-error">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Error Loading Quiz
          </CardTitle>
          <CardDescription>Unable to load quiz questions. Please try again later.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onClose} variant="outline" data-testid="button-close-error">
            Close
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto" data-testid="quiz-empty">
        <CardHeader>
          <CardTitle>No Questions Available</CardTitle>
          <CardDescription>This module does not have any quiz questions yet.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onClose} variant="outline" data-testid="button-close-empty">
            Close
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (quizResult) {
    const questionsMap = new Map(questions.map((q) => [q.id, q]));

    return (
      <Card className="w-full max-w-2xl mx-auto" data-testid="quiz-results">
        <CardHeader className="text-center">
          {quizResult.passed ? (
            <>
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Trophy className="h-12 w-12 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl" data-testid="text-quiz-passed">
                Congratulations! You Passed!
              </CardTitle>
              <CardDescription>
                You have successfully completed this training module.
              </CardDescription>
            </>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-destructive/10">
                  <AlertTriangle className="h-12 w-12 text-destructive" />
                </div>
              </div>
              <CardTitle className="text-2xl" data-testid="text-quiz-failed">
                Quiz Not Passed
              </CardTitle>
              <CardDescription>
                You need {quizResult.passingScore}% to pass. Please review the material and try
                again.
              </CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center gap-8 py-4 border-y">
            <div className="text-center">
              <div className="text-3xl font-bold" data-testid="text-score">
                {quizResult.score}%
              </div>
              <div className="text-sm text-muted-foreground">Your Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold" data-testid="text-correct-count">
                {quizResult.correctAnswers}/{quizResult.totalQuestions}
              </div>
              <div className="text-sm text-muted-foreground">Correct Answers</div>
            </div>
            <div className="text-center">
              <Badge
                variant={quizResult.passed ? "default" : "destructive"}
                data-testid="badge-pass-status"
              >
                {quizResult.passed ? "PASSED" : "FAILED"}
              </Badge>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Question Review</h3>
            {quizResult.gradedAnswers.map((gradedAnswer, index) => {
              const question = questionsMap.get(gradedAnswer.questionId);
              if (!question) return null;

              const selectedOption = question.options.find(
                (o) => o.id === gradedAnswer.selectedOptionId,
              );
              const correctOption = question.options.find(
                (o) => o.id === gradedAnswer.correctOptionId,
              );

              return (
                <div
                  key={gradedAnswer.questionId}
                  className="p-4 rounded-lg border"
                  data-testid={`result-question-${index}`}
                >
                  <div className="flex items-start gap-3">
                    {gradedAnswer.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 space-y-2">
                      <p className="font-medium">
                        {index + 1}. {question.question}
                      </p>
                      {gradedAnswer.selectedOptionId ? (
                        <p className="text-sm">
                          <span className="text-muted-foreground">Your answer: </span>
                          <span
                            className={gradedAnswer.isCorrect ? "text-primary" : "text-destructive"}
                          >
                            {selectedOption?.text || "Unknown"}
                          </span>
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No answer provided</p>
                      )}
                      {!gradedAnswer.isCorrect && correctOption && (
                        <p className="text-sm">
                          <span className="text-muted-foreground">Correct answer: </span>
                          <span className="text-primary">{correctOption.text}</span>
                        </p>
                      )}
                      {gradedAnswer.explanation && (
                        <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded mt-2">
                          {gradedAnswer.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            {!quizResult.passed && (
              <Button onClick={handleRetake} variant="outline" data-testid="button-retake">
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake Quiz
              </Button>
            )}
            <Button onClick={onClose} data-testid="button-close-results">
              {quizResult.passed ? "Complete" : "Close"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const currentAnswer = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="quiz-container">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle data-testid="text-question-progress">
              Question {currentQuestionIndex + 1} of {questions.length}
            </CardTitle>
            <CardDescription>
              {answeredCount} of {questions.length} questions answered
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-quiz"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <Progress value={progressPercentage} className="mt-4" data-testid="progress-quiz" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium" data-testid="text-question">
            {currentQuestion.question}
          </h3>
          <RadioGroup
            value={currentAnswer || ""}
            onValueChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
            className="space-y-3"
          >
            {currentQuestion.options.map((option) => (
              <div
                key={option.id}
                className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer"
              >
                <RadioGroupItem
                  value={option.id}
                  id={`option-${option.id}`}
                  data-testid={`radio-option-${option.id}`}
                />
                <Label htmlFor={`option-${option.id}`} className="flex-1 cursor-pointer">
                  {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="flex justify-between gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            data-testid="button-previous"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="flex gap-3">
            {isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                data-testid="button-submit"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Quiz"
                )}
              </Button>
            ) : (
              <Button onClick={handleNext} data-testid="button-next">
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
