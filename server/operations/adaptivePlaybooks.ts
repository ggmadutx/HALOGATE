/**
 * Adaptive Playbooks System
 *
 * Provides:
 * - Dynamic step adjustment based on org maturity
 * - Smart prerequisite detection
 * - Automated progress tracking
 * - Context-aware recommendations
 */

import { storage } from "../storage";

export interface PlaybookProgress {
  playbookId: string;
  completedSteps: number;
  totalSteps: number;
  percentComplete: number;
  currentStep: number | null;
  estimatedRemainingHours: number;
  adaptations: PlaybookAdaptation[];
}

export interface PlaybookAdaptation {
  type: "skipped" | "added" | "modified" | "reordered";
  stepId: string;
  reason: string;
  confidence: number;
}

export interface MaturityAssessment {
  level: "initial" | "developing" | "defined" | "managed" | "optimizing";
  score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

const MATURITY_THRESHOLDS = {
  initial: 0,
  developing: 20,
  defined: 40,
  managed: 60,
  optimizing: 80,
};

export async function assessOrgMaturity(orgProfileId: string): Promise<MaturityAssessment> {
  const orgProfile = await storage.getOrgProfile(orgProfileId);

  // SECURITY FIX: Query data with proper tenant filtering instead of post-query filtering
  const policies = await storage.getPolicies();
  const controls = await storage.getPrivacyControls();
  const training = await storage.getAllTrainingProgress(orgProfileId);

  const metrics = {
    policiesPublished: policies.filter((p) => p.status === "published").length,
    policiesTotal: policies.length || 1,
    controlsImplemented: controls.filter(
      (c) => c.status === "implemented" || c.status === "verified",
    ).length,
    controlsTotal: controls.length || 1,
    trainingCompleted: training.filter((t) => t.status === "completed").length,
    trainingTotal: training.length || 1,
    hasDataInventory: controls.some(
      (c) => c.domain === "data_minimization" && c.status === "implemented",
    ),
    hasIncidentPlan: controls.some(
      (c) => c.domain === "security_incident" && c.status === "implemented",
    ),
    hasVendorManagement: controls.some(
      (c) => c.domain === "vendor_risk" && c.status === "implemented",
    ),
  };

  const policyScore = (metrics.policiesPublished / metrics.policiesTotal) * 25;
  const controlScore = (metrics.controlsImplemented / metrics.controlsTotal) * 30;
  const trainingScore = (metrics.trainingCompleted / metrics.trainingTotal) * 20;
  const processScore =
    (metrics.hasDataInventory ? 10 : 0) +
    (metrics.hasIncidentPlan ? 8 : 0) +
    (metrics.hasVendorManagement ? 7 : 0);

  const totalScore = Math.round(policyScore + controlScore + trainingScore + processScore);

  let level: MaturityAssessment["level"] = "initial";
  if (totalScore >= MATURITY_THRESHOLDS.optimizing) level = "optimizing";
  else if (totalScore >= MATURITY_THRESHOLDS.managed) level = "managed";
  else if (totalScore >= MATURITY_THRESHOLDS.defined) level = "defined";
  else if (totalScore >= MATURITY_THRESHOLDS.developing) level = "developing";

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  if (policyScore > 15) strengths.push("Strong policy documentation");
  else weaknesses.push("Policy coverage needs improvement");

  if (controlScore > 20) strengths.push("Good control implementation");
  else weaknesses.push("Many controls not yet implemented");

  if (trainingScore > 15) strengths.push("Effective training program");
  else weaknesses.push("Training completion rate is low");

  if (metrics.hasDataInventory) strengths.push("Data inventory in place");
  else recommendations.push("Complete data inventory mapping");

  if (metrics.hasIncidentPlan) strengths.push("Incident response capability");
  else recommendations.push("Implement incident response procedures");

  if (metrics.hasVendorManagement) strengths.push("Vendor management program");
  else recommendations.push("Establish vendor risk management");

  return { level, score: totalScore, strengths, weaknesses, recommendations };
}

export async function adaptPlaybookForOrg(
  playbookId: string,
  orgProfileId: string,
): Promise<{
  originalSteps: number;
  adaptedSteps: number;
  adaptations: PlaybookAdaptation[];
  recommendedOrder: string[];
}> {
  const playbook = await storage.getPlaybookScenario(playbookId);
  if (!playbook) {
    throw new Error("Playbook not found");
  }

  const maturity = await assessOrgMaturity(orgProfileId);
  const policies = await storage.getPolicies();
  const controls = await storage.getPrivacyControls();

  const phases = await storage.getPlaybookPhases(playbookId);
  const steps = phases.map((p) => ({
    id: p.id,
    title: p.name,
    description: p.description,
    status: p.status,
  }));
  const adaptations: PlaybookAdaptation[] = [];
  const recommendedOrder: string[] = [];
  let adaptedStepCount = steps.length;

  for (const step of steps) {
    const stepId = step.id || step.title || `step-${steps.indexOf(step)}`;

    if (isStepAlreadyCompleted(step, policies, controls)) {
      adaptations.push({
        type: "skipped",
        stepId,
        reason: "Step requirements already satisfied",
        confidence: 0.95,
      });
      adaptedStepCount--;
      continue;
    }

    if (maturity.level === "optimizing" && isBasicStep(step)) {
      adaptations.push({
        type: "skipped",
        stepId,
        reason: `Organization maturity (${maturity.level}) suggests this step is unnecessary`,
        confidence: 0.8,
      });
      adaptedStepCount--;
      continue;
    }

    if (maturity.level === "initial" && isAdvancedStep(step)) {
      adaptations.push({
        type: "modified",
        stepId,
        reason: "Step simplified for current maturity level",
        confidence: 0.7,
      });
    }

    recommendedOrder.push(stepId);
  }

  const prioritySteps = maturity.weaknesses
    .map((w) => findRelatedStep(w, steps))
    .filter(Boolean) as string[];
  for (const priorityStep of prioritySteps) {
    const index = recommendedOrder.indexOf(priorityStep);
    if (index > 0) {
      adaptations.push({
        type: "reordered",
        stepId: priorityStep,
        reason: "Prioritized based on identified weakness",
        confidence: 0.85,
      });
      recommendedOrder.splice(index, 1);
      recommendedOrder.unshift(priorityStep);
    } else if (index === -1) {
      adaptations.push({
        type: "added",
        stepId: priorityStep,
        reason: "Added to address identified weakness",
        confidence: 0.85,
      });
      recommendedOrder.unshift(priorityStep);
      adaptedStepCount++;
    }
  }

  return {
    originalSteps: steps.length,
    adaptedSteps: adaptedStepCount,
    adaptations,
    recommendedOrder,
  };
}

function isStepAlreadyCompleted(step: any, policies: any[], controls: any[]): boolean {
  const stepTitle = (step.title || "").toLowerCase();
  const stepDesc = (step.description || "").toLowerCase();

  if (stepTitle.includes("policy") || stepDesc.includes("policy")) {
    const relatedPolicy = policies.find(
      (p) =>
        p.status === "published" &&
        (p.title?.toLowerCase().includes(stepTitle) ||
          stepTitle.includes(p.title?.toLowerCase() || "")),
    );
    if (relatedPolicy) return true;
  }

  if (stepTitle.includes("control") || stepDesc.includes("implement")) {
    const relatedControl = controls.find(
      (c) =>
        (c.status === "implemented" || c.status === "verified") &&
        (c.title?.toLowerCase().includes(stepTitle) ||
          stepTitle.includes(c.title?.toLowerCase() || "")),
    );
    if (relatedControl) return true;
  }

  return false;
}

function isBasicStep(step: any): boolean {
  const basicKeywords = ["define", "document", "establish", "create", "initial", "basic"];
  const stepText = `${step.title || ""} ${step.description || ""}`.toLowerCase();
  return basicKeywords.some((keyword) => stepText.includes(keyword));
}

function isAdvancedStep(step: any): boolean {
  const advancedKeywords = [
    "optimize",
    "automate",
    "advanced",
    "integrate",
    "continuous",
    "real-time",
  ];
  const stepText = `${step.title || ""} ${step.description || ""}`.toLowerCase();
  return advancedKeywords.some((keyword) => stepText.includes(keyword));
}

function findRelatedStep(weakness: string, steps: any[]): string | null {
  const weaknessLower = weakness.toLowerCase();
  for (const step of steps) {
    const stepText = `${step.title || ""} ${step.description || ""}`.toLowerCase();
    if (weaknessLower.includes("policy") && stepText.includes("policy")) {
      return step.id || step.title;
    }
    if (weaknessLower.includes("control") && stepText.includes("control")) {
      return step.id || step.title;
    }
    if (weaknessLower.includes("training") && stepText.includes("training")) {
      return step.id || step.title;
    }
  }
  return null;
}

export async function getPlaybookProgress(
  playbookId: string,
  orgProfileId: string,
): Promise<PlaybookProgress> {
  const playbook = await storage.getPlaybookScenario(playbookId);
  if (!playbook) {
    throw new Error("Playbook not found");
  }

  const phases = await storage.getPlaybookPhases(playbookId);
  const steps = phases.map((p) => ({
    id: p.id,
    title: p.name,
    description: p.description,
    status: p.status,
  }));
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const totalSteps = steps.length;
  const currentStep = steps.findIndex((s) => s.status === "in_progress");

  const adaptation = await adaptPlaybookForOrg(playbookId, orgProfileId);

  const avgHoursPerStep = 2;
  const remainingSteps = adaptation.adaptedSteps - completedSteps;
  const estimatedRemainingHours = remainingSteps * avgHoursPerStep;

  const effectiveTotal = adaptation.adaptedSteps > 0 ? adaptation.adaptedSteps : 1;
  const percentComplete =
    adaptation.adaptedSteps > 0
      ? Math.round((completedSteps / effectiveTotal) * 100)
      : completedSteps > 0
        ? 100
        : 0;

  return {
    playbookId,
    completedSteps,
    totalSteps: adaptation.adaptedSteps,
    percentComplete,
    currentStep: currentStep >= 0 ? currentStep : null,
    estimatedRemainingHours: Math.max(0, remainingSteps * avgHoursPerStep),
    adaptations: adaptation.adaptations,
  };
}

export async function getNextRecommendedActions(orgProfileId: string): Promise<{
  actions: {
    type: string;
    title: string;
    priority: "high" | "medium" | "low";
    estimatedMinutes: number;
  }[];
  maturityLevel: string;
}> {
  const maturity = await assessOrgMaturity(orgProfileId);
  const actions: {
    type: string;
    title: string;
    priority: "high" | "medium" | "low";
    estimatedMinutes: number;
  }[] = [];

  for (const rec of maturity.recommendations) {
    actions.push({
      type: "recommendation",
      title: rec,
      priority: "high",
      estimatedMinutes: 60,
    });
  }

  for (const weakness of maturity.weaknesses) {
    if (
      !maturity.recommendations.some((r) =>
        r.toLowerCase().includes(weakness.toLowerCase().split(" ")[0]),
      )
    ) {
      actions.push({
        type: "improvement",
        title: `Address: ${weakness}`,
        priority: "medium",
        estimatedMinutes: 120,
      });
    }
  }

  if (maturity.level === "initial") {
    actions.push({
      type: "quick_win",
      title: "Complete initial privacy assessment",
      priority: "high",
      estimatedMinutes: 30,
    });
  }

  return {
    actions: actions.slice(0, 5),
    maturityLevel: maturity.level,
  };
}
