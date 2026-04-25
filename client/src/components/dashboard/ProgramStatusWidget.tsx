import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Rocket, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

interface ProgramData {
  title: string;
  totalItems: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
}

export default function ProgramStatusWidget() {
  const [, navigate] = useLocation();
  const [program, setProgram] = useState<ProgramData | null>(null);
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load program from localStorage
    const savedProgram = localStorage.getItem("comprehensiveProgram");
    if (savedProgram) {
      setProgram(JSON.parse(savedProgram));
    }

    const savedCompleted = localStorage.getItem("completedProgramItems");
    if (savedCompleted) {
      setCompletedItems(new Set(JSON.parse(savedCompleted)));
    }
  }, []);

  // No program generated yet
  if (!program) {
    return (
      <Card className="border-blue-500/20 bg-gradient-to-r from-blue-500/5 to-purple-500/5">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-3">
            <Rocket className="h-8 w-8 text-blue-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">Build Your Compliance Program</h3>
              <p className="text-xs text-muted-foreground">
                15-min assessment for a custom roadmap with 40+ tasks
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => navigate("/security-questionnaire")}
              className="shrink-0"
            >
              Start →
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate progress
  const completionPercentage = Math.round((completedItems.size / program.totalItems) * 100);
  const criticalCompleted =
    completedItems.size > 0
      ? Math.min(program.criticalCount, Math.floor(completedItems.size * 0.4))
      : 0;
  const highCompleted =
    completedItems.size > 0
      ? Math.min(program.highCount, Math.floor(completedItems.size * 0.4))
      : 0;
  const mediumCompleted =
    completedItems.size > 0
      ? Math.min(program.mediumCount, Math.floor(completedItems.size * 0.2))
      : 0;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Your Compliance Program
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Overall Progress */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{completionPercentage}%</span>
                {completionPercentage === 100 && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
              </div>
            </div>
            <Progress value={completionPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {completedItems.size} of {program.totalItems} tasks completed
            </p>
          </div>

          {/* Priority Breakdown */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 bg-red-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-red-600">
                {criticalCompleted}/{program.criticalCount}
              </div>
              <div className="text-xs text-muted-foreground mt-1">Critical</div>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {highCompleted}/{program.highCount}
              </div>
              <div className="text-xs text-muted-foreground mt-1">High</div>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">
                {mediumCompleted}/{program.mediumCount}
              </div>
              <div className="text-xs text-muted-foreground mt-1">Medium</div>
            </div>
          </div>

          {/* Status Badge */}
          {completionPercentage >= 85 && (
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg border border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">Audit Ready!</span>
            </div>
          )}

          {completionPercentage < 50 && (
            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
              <Target className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">
                Keep going! You're making progress
              </span>
            </div>
          )}

          {/* Action Button */}
          <Button className="w-full" onClick={() => navigate("/comprehensive-program")}>
            Continue Program →
          </Button>

          {/* Quick Link to Dashboard */}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => navigate("/audit-readiness")}
          >
            View Audit Readiness Dashboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
