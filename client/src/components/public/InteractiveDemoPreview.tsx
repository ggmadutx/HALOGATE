/**
 * Interactive Demo Preview Component
 *
 * Provides inline interactive previews of demos directly on the DemoHub page
 * Allows users to try features without navigating away
 */

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Play,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  FileText,
  Database,
  Shield,
  Zap,
  AlertTriangle,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

// Demo path mapping for correct navigation
const demoPathMap: Record<string, string> = {
  "automated-program": "/demos/automated-program",
  "data-inventory": "/demos/data-inventory",
  "incident-response": "/demos/incident-response",
  "compliance-assessment": "/demos/compliance-assessment",
  "third-party-risk": "/demos/third-party-risk",
  "wallet-screening": "/demos/wallet-screening",
  "dsar-automation": "/demos/dsar-automation",
  "consent-center": "/demos/consent-management",
  "policy-generation": "/demos/policy-generation",
  "smart-contract-audit": "/demos/smart-contract-audit",
  "travel-rule": "/demos/travel-rule",
  "audit-report": "/demos/audit-report",
  "regulatory-collision": "/demos/regulatory-collision",
  "crypto-shredding": "/crypto-shredding",
  "capacity-dashboard": "/demos/capacity-dashboard",
  "live-anchoring": "/demos/live-anchoring",
  "workflow-automation": "/demos",
  "enterprise-controls": "/demos",
  "occ-custody": "/demos/occ-custody-readiness",
  "bank-crypto": "/demos/bank-crypto-integration",
  "nist-key-mgmt": "/demos/nist-key-management",
};

interface InteractiveDemoPreviewProps {
  demoId: string;
  title: string;
  description: string;
  isOpen: boolean;
  onClose: () => void;
}

// Unique simulation data for each demo type
const demoSimulations = {
  "automated-program": {
    steps: [
      { id: 1, label: "Analyzing organization requirements", duration: 1500 },
      { id: 2, label: "Generating 17 privacy policies", duration: 2000 },
      { id: 3, label: "Creating 86 control mappings", duration: 1800 },
      { id: 4, label: "Building operational playbooks", duration: 1200 },
      { id: 5, label: "Finalizing audit documentation", duration: 1000 },
    ],
    results: {
      policiesCreated: 17,
      controlsMapped: 86,
      playbooksGenerated: 12,
      timeToComplete: "< 3 minutes",
    },
  },
  "data-inventory": {
    steps: [
      { id: 1, label: "Scanning connected systems", duration: 1200 },
      { id: 2, label: "Discovering PII data assets", duration: 1800 },
      { id: 3, label: "Classifying data sensitivity", duration: 1500 },
      { id: 4, label: "Mapping data flows", duration: 1600 },
      { id: 5, label: "Generating inventory report", duration: 1000 },
    ],
    results: {
      systemsScanned: 24,
      dataAssetsFound: 486,
      piiElementsIdentified: 142,
      dataFlowsMapped: 89,
    },
  },
  "incident-response": {
    steps: [
      { id: 1, label: "Detecting security event", duration: 800 },
      { id: 2, label: "Assessing breach severity", duration: 1200 },
      { id: 3, label: "Identifying affected jurisdictions", duration: 1500 },
      { id: 4, label: "Calculating notification requirements", duration: 1300 },
      { id: 5, label: "Preparing stakeholder communications", duration: 1100 },
    ],
    results: {
      severityLevel: "High",
      affectedRecords: "15,234",
      jurisdictions: ["GDPR", "CCPA", "LGPD"],
      notificationDeadline: "72 hours",
    },
  },
  "compliance-assessment": {
    steps: [
      { id: 1, label: "Loading compliance framework", duration: 1000 },
      { id: 2, label: "Analyzing current controls", duration: 1600 },
      { id: 3, label: "Identifying gaps", duration: 1400 },
      { id: 4, label: "Calculating risk scores", duration: 1200 },
      { id: 5, label: "Generating recommendations", duration: 1300 },
    ],
    results: {
      overallScore: 78,
      criticalGaps: 4,
      highRiskItems: 12,
      recommendations: 23,
    },
  },
  "third-party-risk": {
    steps: [
      { id: 1, label: "Collecting vendor information", duration: 1100 },
      { id: 2, label: "Analyzing security posture", duration: 1500 },
      { id: 3, label: "Reviewing documentation", duration: 1300 },
      { id: 4, label: "Scoring risk factors", duration: 1400 },
      { id: 5, label: "Creating risk profile", duration: 900 },
    ],
    results: {
      riskScore: "Medium (56/100)",
      documentationComplete: "82%",
      securityGaps: 7,
      complianceStatus: "Acceptable",
    },
  },
  "wallet-screening": {
    steps: [
      { id: 1, label: "Connecting to blockchain networks", duration: 1000 },
      { id: 2, label: "Running OFAC/EU/UN sanctions check", duration: 1800 },
      { id: 3, label: "Analyzing transaction patterns", duration: 1600 },
      { id: 4, label: "ML risk scoring engine processing", duration: 1400 },
      { id: 5, label: "Generating compliance certificate", duration: 1100 },
    ],
    results: {
      walletsScreened: 1,
      sanctionsChecked: 3,
      riskScore: "Low (12/100)",
      evidenceCoverage: "98.4%",
    },
  },
  "dsar-automation": {
    steps: [
      { id: 1, label: "Verifying requester identity", duration: 1200 },
      { id: 2, label: "Scanning 6 connected systems", duration: 2000 },
      { id: 3, label: "Discovering personal data records", duration: 1800 },
      { id: 4, label: "Applying automated redaction rules", duration: 1500 },
      { id: 5, label: "Generating DSAR response package", duration: 1000 },
    ],
    results: {
      systemsSearched: 6,
      recordsFound: 847,
      redactionsApplied: 124,
      responseTime: "< 48 hours",
    },
  },
  "consent-center": {
    steps: [
      { id: 1, label: "Loading consent preference center", duration: 800 },
      { id: 2, label: "Detecting user jurisdiction (GDPR)", duration: 1000 },
      { id: 3, label: "Rendering compliant consent banner", duration: 900 },
      { id: 4, label: "Recording consent with blockchain proof", duration: 1400 },
      { id: 5, label: "Syncing preferences across systems", duration: 1100 },
    ],
    results: {
      consentCategories: 5,
      jurisdictionDetected: "GDPR (EU)",
      proofGenerated: "SHA-256 hash",
      syncedSystems: 8,
    },
  },
  "policy-generation": {
    steps: [
      { id: 1, label: "Analyzing applicable regulations", duration: 1300 },
      { id: 2, label: "Identifying required policy sections", duration: 1100 },
      { id: 3, label: "Generating policy content with AI", duration: 2200 },
      { id: 4, label: "Applying organization context", duration: 1000 },
      { id: 5, label: "Formatting for distribution", duration: 800 },
    ],
    results: {
      policiesGenerated: 1,
      sectionsCreated: 14,
      regulationsCovered: 4,
      wordCount: "2,847",
    },
  },
  "ai-risk-assessment": {
    steps: [
      { id: 1, label: "Loading AI system inventory", duration: 1000 },
      { id: 2, label: "Evaluating EU AI Act classification", duration: 1600 },
      { id: 3, label: "Assessing bias and fairness metrics", duration: 1800 },
      { id: 4, label: "Checking transparency requirements", duration: 1200 },
      { id: 5, label: "Generating risk mitigation plan", duration: 1400 },
    ],
    results: {
      riskClassification: "High-Risk",
      biasScore: "Low (8%)",
      transparencyGaps: 3,
      mitigationActions: 7,
    },
  },
  "smart-contract-audit": {
    steps: [
      { id: 1, label: "Parsing Solidity source code", duration: 1100 },
      { id: 2, label: "Running static analysis patterns", duration: 1900 },
      { id: 3, label: "Checking for common vulnerabilities", duration: 1700 },
      { id: 4, label: "Analyzing gas optimization opportunities", duration: 1300 },
      { id: 5, label: "Generating security report", duration: 1000 },
    ],
    results: {
      linesAnalyzed: 847,
      vulnerabilitiesFound: 2,
      severityLevel: "Medium",
      gasOptimizations: 4,
    },
  },
  "travel-rule": {
    steps: [
      { id: 1, label: "Identifying transaction parties", duration: 900 },
      { id: 2, label: "Collecting originator information", duration: 1200 },
      { id: 3, label: "Gathering beneficiary data", duration: 1100 },
      { id: 4, label: "Packaging IVMS101 message", duration: 1400 },
      { id: 5, label: "Transmitting to counterparty VASP", duration: 1300 },
    ],
    results: {
      messageFormat: "IVMS101",
      dataFieldsPopulated: 18,
      transmissionStatus: "Delivered",
      complianceScore: "100%",
    },
  },
  "audit-report": {
    steps: [
      { id: 1, label: "Querying event log database", duration: 1000 },
      { id: 2, label: "Filtering by date range and user", duration: 800 },
      { id: 3, label: "Generating cryptographic proofs", duration: 1500 },
      { id: 4, label: "Creating tamper-evident timeline", duration: 1200 },
      { id: 5, label: "Exporting audit package", duration: 900 },
    ],
    results: {
      eventsLogged: 12847,
      usersTracked: 34,
      proofAnchors: 156,
      exportFormat: "PDF + JSON",
    },
  },
  "crypto-shredding": {
    steps: [
      { id: 1, label: "Identifying data subject records", duration: 1100 },
      { id: 2, label: "Locating encryption key references", duration: 1300 },
      { id: 3, label: "Initiating key destruction ceremony", duration: 1600 },
      { id: 4, label: "Verifying data inaccessibility", duration: 1400 },
      { id: 5, label: "Generating deletion certificate", duration: 1000 },
    ],
    results: {
      keysDestroyed: 1,
      recordsAffected: 2341,
      verificationStatus: "Confirmed",
      certificateHash: "0x7f83...9069",
    },
  },
  "regulatory-collision": {
    steps: [
      { id: 1, label: "Scanning regulatory feeds", duration: 1200 },
      { id: 2, label: "Parsing new legislation text", duration: 1500 },
      { id: 3, label: "AI collision detection running", duration: 2000 },
      { id: 4, label: "Mapping overlapping requirements", duration: 1300 },
      { id: 5, label: "Generating harmonization plan", duration: 1000 },
    ],
    results: {
      regulationsAnalyzed: 12,
      collisionsDetected: 5,
      controlsAffected: 23,
      harmonizationActions: 8,
    },
  },
  "workflow-automation": {
    steps: [
      { id: 1, label: "Loading workflow templates", duration: 900 },
      { id: 2, label: "Configuring event triggers", duration: 1200 },
      { id: 3, label: "Mapping task assignments", duration: 1400 },
      { id: 4, label: "Setting SLA thresholds", duration: 1100 },
      { id: 5, label: "Activating automation engine", duration: 1000 },
    ],
    results: {
      templatesAvailable: 30,
      triggersConfigured: 8,
      tasksAutomated: 47,
      avgTimeReduction: "68%",
    },
  },
  "enterprise-controls": {
    steps: [
      { id: 1, label: "Loading controls library", duration: 800 },
      { id: 2, label: "Indexing 75 regulatory frameworks", duration: 1600 },
      { id: 3, label: "Deduplicating cross-framework controls", duration: 1800 },
      { id: 4, label: "Mapping control relationships", duration: 1300 },
      { id: 5, label: "Generating coverage report", duration: 1000 },
    ],
    results: {
      totalControls: "2,000+",
      frameworksCovered: 75,
      deduplicationRate: "34%",
      coverageScore: "96.2%",
    },
  },
  "live-anchoring": {
    steps: [
      { id: 1, label: "Preparing compliance evidence hash", duration: 1000 },
      { id: 2, label: "Connecting to blockchain network", duration: 1300 },
      { id: 3, label: "Submitting anchor transaction", duration: 2000 },
      { id: 4, label: "Waiting for block confirmation", duration: 1500 },
      { id: 5, label: "Generating immutability certificate", duration: 900 },
    ],
    results: {
      evidenceHash: "0x3a9f...c2d1",
      blockNumber: "19,847,231",
      confirmations: 12,
      certificateStatus: "Verified",
    },
  },
  "capacity-dashboard": {
    steps: [
      { id: 1, label: "Collecting system metrics", duration: 900 },
      { id: 2, label: "Analyzing resource utilization", duration: 1200 },
      { id: 3, label: "Forecasting capacity needs", duration: 1500 },
      { id: 4, label: "Identifying bottlenecks", duration: 1100 },
      { id: 5, label: "Generating optimization plan", duration: 1000 },
    ],
    results: {
      systemsMonitored: 18,
      utilizationAvg: "72%",
      bottlenecksFound: 3,
      forecastAccuracy: "94%",
    },
  },
  "occ-custody": {
    steps: [
      { id: 1, label: "Loading OCC Interpretive Letters", duration: 1100 },
      { id: 2, label: "Assessing fiduciary custody controls", duration: 1600 },
      { id: 3, label: "Evaluating 12 CFR Part 9 compliance", duration: 1800 },
      { id: 4, label: "Checking sub-custody arrangements", duration: 1300 },
      { id: 5, label: "Generating readiness scorecard", duration: 1000 },
    ],
    results: {
      controlsAssessed: 54,
      readinessScore: "74/100",
      criticalGaps: 6,
      regulatoryLetters: 4,
    },
  },
  "bank-crypto": {
    steps: [
      { id: 1, label: "Analyzing current banking controls", duration: 1200 },
      { id: 2, label: "Mapping digital asset risk factors", duration: 1500 },
      { id: 3, label: "Evaluating BSA/AML integration", duration: 1700 },
      { id: 4, label: "Assessing technology infrastructure", duration: 1400 },
      { id: 5, label: "Building integration roadmap", duration: 1100 },
    ],
    results: {
      riskFactorsIdentified: 28,
      controlGaps: 11,
      integrationPhases: 4,
      estimatedTimeline: "18 months",
    },
  },
  "nist-key-mgmt": {
    steps: [
      { id: 1, label: "Inventorying cryptographic keys", duration: 1000 },
      { id: 2, label: "Assessing key lifecycle compliance", duration: 1500 },
      { id: 3, label: "Checking NIST 800-57 requirements", duration: 1800 },
      { id: 4, label: "Evaluating key storage security", duration: 1300 },
      { id: 5, label: "Generating audit findings", duration: 1100 },
    ],
    results: {
      keysInventoried: 142,
      lifecycleCompliance: "81%",
      findingsCount: 9,
      remediationPriority: "High",
    },
  },
  "integration-hub": {
    steps: [
      { id: 1, label: "Testing API connectivity", duration: 900 },
      { id: 2, label: "Authenticating with OAuth 2.0", duration: 1100 },
      { id: 3, label: "Syncing data schemas", duration: 1400 },
      { id: 4, label: "Configuring webhook endpoints", duration: 1200 },
      { id: 5, label: "Activating real-time sync", duration: 800 },
    ],
    results: {
      connectorsActive: 153,
      dataPointsSynced: "24,000+",
      webhooksConfigured: 12,
      syncLatency: "< 500ms",
    },
  },
};

export function InteractiveDemoPreview({
  demoId,
  title,
  description,
  isOpen,
  onClose,
}: InteractiveDemoPreviewProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  // Get demo simulation data (fallback to automated-program if not found)
  const simulation =
    demoSimulations[demoId as keyof typeof demoSimulations] || demoSimulations["automated-program"];

  const handleStartDemo = async () => {
    setIsRunning(true);
    setIsComplete(false);
    setCurrentStep(0);
    setProgress(0);

    // Simulate step-by-step execution
    for (let i = 0; i < simulation.steps.length; i++) {
      setCurrentStep(i);
      setProgress(((i + 1) / simulation.steps.length) * 100);

      // Wait for step duration
      await new Promise((resolve) => setTimeout(resolve, simulation.steps[i].duration));
    }

    setIsComplete(true);
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsComplete(false);
    setCurrentStep(0);
    setProgress(0);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription className="mt-1">{description}</DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Demo Controls */}
          <Card className="border-dashed">
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-4 mb-4">
                <Badge variant="secondary" className="gap-1">
                  <Play className="h-3 w-3" />
                  Interactive Preview
                </Badge>
                <div className="flex gap-2">
                  {!isComplete && !isRunning && (
                    <Button onClick={handleStartDemo} size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      Start Demo
                    </Button>
                  )}
                  {isComplete && (
                    <Button onClick={handleReset} size="sm" variant="outline">
                      <ArrowRight className="h-4 w-4 mr-2" />
                      Try Again
                    </Button>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {isRunning && (
                <div className="space-y-2">
                  <Progress value={progress} className="h-2" />
                  <p className="text-sm text-muted-foreground">{Math.round(progress)}% complete</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Steps Visualization */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Automation Steps
            </h4>
            {simulation.steps.map((step, index) => (
              <Card
                key={step.id}
                className={cn(
                  "transition-all duration-300",
                  index < currentStep &&
                    "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800",
                  index === currentStep &&
                    isRunning &&
                    "bg-blue-50 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 animate-pulse",
                  index > currentStep && "opacity-50",
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors",
                        index < currentStep && "bg-emerald-500 border-emerald-500 text-white",
                        index === currentStep &&
                          isRunning &&
                          "border-blue-500 text-blue-600 dark:text-blue-400",
                        index > currentStep && "border-muted text-muted-foreground",
                      )}
                    >
                      {index < currentStep ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <span className="text-sm font-medium">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          index === currentStep && isRunning && "text-blue-600 dark:text-blue-400",
                        )}
                      >
                        {step.label}
                      </p>
                      {index === currentStep && isRunning && (
                        <p className="text-xs text-muted-foreground mt-1">Processing...</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Results Panel */}
          {isComplete && (
            <Card className="border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <CardTitle className="text-emerald-900 dark:text-emerald-100">
                    Demo Complete!
                  </CardTitle>
                </div>
                <CardDescription className="text-emerald-700 dark:text-emerald-300">
                  Here's what was generated in this simulation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(simulation.results).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3 rounded-md bg-white dark:bg-card border"
                  >
                    <span className="text-sm font-medium capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </span>
                    <Badge variant="secondary" className="font-semibold">
                      {value}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* CTA Section */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-close-preview"
            >
              <X className="h-4 w-4 mr-2" />
              Close Preview
            </Button>
            <Button className="flex-1" asChild data-testid="button-try-full-demo">
              <Link href={demoPathMap[demoId] || `/demos`}>
                <ArrowRight className="h-4 w-4 mr-2" />
                Try Full Demo
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
