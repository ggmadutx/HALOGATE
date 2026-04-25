import { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Award,
  ClipboardCheck,
  GraduationCap,
  Star,
  FileCheck,
  GitBranch,
  Users,
  AlertCircle,
  Shield,
  Database,
} from "lucide-react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { TabLoadingFallback } from "@/components/ui/TabLoadingFallback";
import { CertificationTrackingContent } from "./CertificationTracking";
import { CertificationReadinessContent } from "./CertificationReadinessAssessment";
import { AuditorCertificationContent } from "./AuditorCertification";
import { AuditorScorecardContent } from "./AuditorScorecard";
import { StatementOfApplicabilityTab } from "./StatementOfApplicability";
import { IsoClauseMappingTab } from "./IsoClauseMapping";
import { ManagementReviewTab } from "./ManagementReview";
import { CAPARegisterTab } from "./CAPARegister";
import { RiskTreatmentPlanTab } from "./RiskTreatmentPlan";
import { AssetRegisterTab } from "./AssetRegister";
import { useTabUrl } from "@/hooks/use-tab-url";

const VALID_TABS = [
  "certification-tracking",
  "readiness-assessment",
  "statement-of-applicability",
  "iso-clause-mapping",
  "management-review",
  "capa-register",
  "risk-treatment",
  "asset-register",
  "auditor-certification",
  "auditor-scorecard",
] as const;

export default function CertificationHub() {
  const [activeTab, handleTabChange] = useTabUrl(
    "/certification-hub",
    "certification-tracking",
    VALID_TABS,
  );

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-certification-hub">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-certification-hub">
          {" "}
          Certification Hub
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-certification-hub">
          Unified certification management, ISO controls, readiness
        </p>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList className="flex flex-wrap h-auto gap-1" data-testid="tabs-certification-hub">
          {" "}
          <TabsTrigger value="certification-tracking" data-testid="tab-certification-tracking">
            {" "}
            <Award className="h-4 w-4 mr-1" /> Tracking
          </TabsTrigger>{" "}
          <TabsTrigger value="readiness-assessment" data-testid="tab-readiness-assessment">
            {" "}
            <ClipboardCheck className="h-4 w-4 mr-1" /> Readiness
          </TabsTrigger>{" "}
          <TabsTrigger
            value="statement-of-applicability"
            data-testid="tab-statement-of-applicability"
          >
            {" "}
            <FileCheck className="h-4 w-4 mr-1" /> SoA
          </TabsTrigger>{" "}
          <TabsTrigger value="iso-clause-mapping" data-testid="tab-iso-clause-mapping">
            {" "}
            <GitBranch className="h-4 w-4 mr-1" /> Clause Mapping
          </TabsTrigger>{" "}
          <TabsTrigger value="management-review" data-testid="tab-management-review">
            {" "}
            <Users className="h-4 w-4 mr-1" /> Management Review
          </TabsTrigger>{" "}
          <TabsTrigger value="capa-register" data-testid="tab-capa-register">
            {" "}
            <AlertCircle className="h-4 w-4 mr-1" /> CAPA
          </TabsTrigger>{" "}
          <TabsTrigger value="risk-treatment" data-testid="tab-risk-treatment">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Risk Treatment
          </TabsTrigger>{" "}
          <TabsTrigger value="asset-register" data-testid="tab-asset-register">
            {" "}
            <Database className="h-4 w-4 mr-1" /> Assets
          </TabsTrigger>{" "}
          <TabsTrigger value="auditor-certification" data-testid="tab-auditor-certification">
            {" "}
            <GraduationCap className="h-4 w-4 mr-1" /> Auditor Cert
          </TabsTrigger>{" "}
          <TabsTrigger value="auditor-scorecard" data-testid="tab-auditor-scorecard">
            {" "}
            <Star className="h-4 w-4 mr-1" /> Scorecard
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="certification-tracking">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <CertificationTrackingContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="readiness-assessment">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <CertificationReadinessContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="statement-of-applicability">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <StatementOfApplicabilityTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="iso-clause-mapping">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <IsoClauseMappingTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="management-review">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <ManagementReviewTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="capa-register">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <CAPARegisterTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="risk-treatment">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <RiskTreatmentPlanTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="asset-register">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <AssetRegisterTab />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="auditor-certification">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <AuditorCertificationContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
        <TabsContent value="auditor-scorecard">
          {" "}
          <ErrorBoundary>
            {" "}
            <Suspense fallback={<TabLoadingFallback />}>
              {" "}
              <AuditorScorecardContent />{" "}
            </Suspense>{" "}
          </ErrorBoundary>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
