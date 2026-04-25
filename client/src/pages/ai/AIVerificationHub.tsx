import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTabUrl } from "@/hooks/use-tab-url";
import { TripleLockVerificationCard } from "@/components/ai/TripleLockVerification";
import { ExplainableAICard } from "@/components/ai/ExplainableAICard";
import { VerificationSandboxCard } from "@/components/ai/VerificationSandbox";
import { AlgorithmicImpactCard } from "@/components/ai/AlgorithmicImpactCard";
import { MultiSigAnchoringCard } from "@/components/ai/MultiSigAnchoring";
import { DualValidationEngineCard } from "@/components/ai/DualValidationEngine";
import { ProvenanceMetadataCard } from "@/components/ai/ProvenanceMetadata";
import { RegulatoryRegressionTestingCard } from "@/components/ai/RegulatoryRegressionTesting";
import { ValidationGateCard } from "@/components/ai/ValidationGate";
import {
  ShieldCheck,
  Brain,
  FlaskConical,
  Scale,
  Fingerprint,
  Swords,
  FileText,
  TestTubes,
  Lock,
} from "lucide-react";

const VALID_TABS = [
  "triple-lock",
  "explainable-ai",
  "verification-sandbox",
  "algorithmic-impact",
  "multi-sig-anchoring",
  "dual-validation",
  "provenance-metadata",
  "regression-testing",
  "validation-gate",
] as const;

export default function AIVerificationHub() {
  const [activeTab, handleTabChange] = useTabUrl("/ai-verification-hub", "triple-lock", VALID_TABS);

  return (
    <div className="space-y-6" data-testid="page-ai-verification-hub">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="title-verification-hub">
          AI Verification Hub
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-verification-hub">
          Triple-Lock Verification Architecture — every AI action is guardrailed, peer-reviewed, and
          human-approved before certification
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList
          className="flex-wrap h-auto gap-1 bg-muted/50 p-1"
          data-testid="tabs-verification-hub"
        >
          <TabsTrigger
            value="triple-lock"
            className="gap-1.5 text-xs"
            data-testid="tab-triple-lock"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Triple-Lock
          </TabsTrigger>
          <TabsTrigger
            value="explainable-ai"
            className="gap-1.5 text-xs"
            data-testid="tab-explainable-ai"
          >
            <Brain className="h-3.5 w-3.5" /> Explainable AI
          </TabsTrigger>
          <TabsTrigger
            value="verification-sandbox"
            className="gap-1.5 text-xs"
            data-testid="tab-verification-sandbox"
          >
            <FlaskConical className="h-3.5 w-3.5" /> Sandbox
          </TabsTrigger>
          <TabsTrigger
            value="algorithmic-impact"
            className="gap-1.5 text-xs"
            data-testid="tab-algorithmic-impact"
          >
            <Scale className="h-3.5 w-3.5" /> Impact Assessments
          </TabsTrigger>
          <TabsTrigger
            value="multi-sig-anchoring"
            className="gap-1.5 text-xs"
            data-testid="tab-multi-sig-anchoring"
          >
            <Fingerprint className="h-3.5 w-3.5" /> Multi-Sig Proofs
          </TabsTrigger>
          <TabsTrigger
            value="dual-validation"
            className="gap-1.5 text-xs"
            data-testid="tab-dual-validation"
          >
            <Swords className="h-3.5 w-3.5" /> Dual Validation
          </TabsTrigger>
          <TabsTrigger
            value="provenance-metadata"
            className="gap-1.5 text-xs"
            data-testid="tab-provenance-metadata"
          >
            <FileText className="h-3.5 w-3.5" /> Provenance
          </TabsTrigger>
          <TabsTrigger
            value="regression-testing"
            className="gap-1.5 text-xs"
            data-testid="tab-regression-testing"
          >
            <TestTubes className="h-3.5 w-3.5" /> Regression Testing
          </TabsTrigger>
          <TabsTrigger
            value="validation-gate"
            className="gap-1.5 text-xs"
            data-testid="tab-validation-gate"
          >
            <Lock className="h-3.5 w-3.5" /> ValidationGate
          </TabsTrigger>
        </TabsList>

        <TabsContent value="triple-lock" className="mt-4">
          <TripleLockVerificationCard />
        </TabsContent>
        <TabsContent value="explainable-ai" className="mt-4">
          <ExplainableAICard />
        </TabsContent>
        <TabsContent value="verification-sandbox" className="mt-4">
          <VerificationSandboxCard />
        </TabsContent>
        <TabsContent value="algorithmic-impact" className="mt-4">
          <AlgorithmicImpactCard />
        </TabsContent>
        <TabsContent value="multi-sig-anchoring" className="mt-4">
          <MultiSigAnchoringCard />
        </TabsContent>
        <TabsContent value="dual-validation" className="mt-4">
          <DualValidationEngineCard />
        </TabsContent>
        <TabsContent value="provenance-metadata" className="mt-4">
          <ProvenanceMetadataCard />
        </TabsContent>
        <TabsContent value="regression-testing" className="mt-4">
          <RegulatoryRegressionTestingCard />
        </TabsContent>
        <TabsContent value="validation-gate" className="mt-4">
          <ValidationGateCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
