#!/bin/bash
# For each missing import target, find the most recent version in git history (any branch) and restore it.
set -e

# Targets (from find_missing_imports.py output, normalized)
TARGETS=(
  "client/src/pages/global-compliance/Phase18OperationalDashboard.tsx"
  "client/src/components/dashboard/DataLineageVisualizer.tsx"
  "client/src/components/dashboard/RegulatoryWatchPanel.tsx"
  "server/cron/atScaleEnforcement.ts"
  "server/middleware/residencyGuard.ts"
  "server/middleware/quotaEnforcement.ts"
  "server/middleware/jurisdictionEnforcement.ts"
  "server/middleware/dataResidencyEnforcement.ts"
  "server/middleware/securityClearance.ts"
  "server/middleware/usageMetering.ts"
  "server/middleware/llmGateway.ts"
  "server/middleware/policyEnforcement.ts"
  "server/middleware/proGuard.ts"
  "server/middleware/regulatoryGate.ts"
  "server/operations/healthChecks.ts"
  "server/operations/productionSafety.ts"
  "server/operations/operationalReadinessGate.ts"
  "server/replit_integrations/auth/replitAuth.ts"
  "server/routes/atScaleEnforcement.ts"
  "server/routes/automationRoutes.ts"
  "server/routes/billingPortalRoutes.ts"
  "server/routes/blockchainAttestationsRoutes.ts"
  "server/routes/blockchainEvidenceProofRoutes.ts"
  "server/routes/blockchainGovernanceRoutes.ts"
  "server/routes/cardOfTheDayRoutes.ts"
  "server/routes/communityRoutes.ts"
  "server/routes/complianceCelebrationRoutes.ts"
  "server/routes/complianceCockpitRoutes.ts"
  "server/routes/complianceDataRoutes.ts"
  "server/routes/complianceEarlyWarningRoutes.ts"
  "server/routes/complianceFlywheelRoutes.ts"
  "server/routes/complianceFutureLensRoutes.ts"
  "server/routes/complianceGuardianRoutes.ts"
  "server/routes/complianceHealthRoutes.ts"
  "server/routes/complianceImpactSimulatorRoutes.ts"
  "server/routes/complianceLanguageRoutes.ts"
  "server/routes/complianceLiveBoardRoutes.ts"
  "server/routes/complianceMomentumRoutes.ts"
  "server/routes/complianceNarrativeRoutes.ts"
  "server/routes/compliancePulseRoutes.ts"
  "server/routes/complianceQuestRoutes.ts"
  "server/routes/complianceRecognitionRoutes.ts"
  "server/routes/complianceRitualsRoutes.ts"
  "server/routes/complianceSparkRoutes.ts"
  "server/routes/complianceVibesRoutes.ts"
  "server/routes/complianceWisdomRoutes.ts"
  "server/routes/dataMeshRoutes.ts"
  "server/routes/digitalTwinRoutes.ts"
  "server/routes/exposureGraphRoutes.ts"
  "server/routes/futureFitRoutes.ts"
  "server/routes/intelligenceTriagerRoutes.ts"
  "server/routes/intentAuditorRoutes.ts"
  "server/routes/jurisdictionLiveAdvisorRoutes.ts"
  "server/routes/jurisdictionRoutes.ts"
  "server/routes/missionControlPrefsRoutes.ts"
  "server/routes/observabilityRoutes.ts"
  "server/routes/onboardingHandoff.ts"
  "server/routes/orgInsightsRoutes.ts"
  "server/routes/partner-revenue.ts"
  "server/routes/partner/commissionsRoutes.ts"
  "server/routes/partner/mdfRoutes.ts"
  "server/routes/readiness-paths-routes.ts"
  "server/routes/reasoningNexusRoutes.ts"
  "server/routes/regulatoryIngestion.ts"
  "server/routes/remediationRoutes.ts"
  "server/routes/sovereign-tier-routes.ts"
  "server/routes/usComplianceRoutes.ts"
  "server/routes/vaultRoutes.ts"
  "server/routes/workItemsRoutes.ts"
  "server/security/tenantEnforcement.ts"
  "server/services/bigQueryOffloadService.ts"
  "server/services/complianceRoadmapService.ts"
  "server/services/evidenceCollectionRegistry.ts"
  "server/services/forensicTimelineService.ts"
  "server/services/griotAuditEvidenceService.ts"
  "server/services/intentAuditorAgent.ts"
  "server/services/modelArmorService.ts"
  "server/services/secopsAgent.ts"
  "server/services/sovereignReportPdfService.ts"
  "server/services/sovereignResilienceService.ts"
  "server/services/taxonomyService.ts"
  "server/services/todayViewService.ts"
  "server/services/triageSupervisorAgent.ts"
  "server/utils/logSanitizer.ts"
  "shared/command-actions.ts"
  "shared/epistemicDecay.ts"
  "shared/roleAccessMatrix.ts"
  "shared/schema/assessmentWorkflow.ts"
  "shared/schema/dora-roi.ts"
  "shared/schema/esg.ts"
  "shared/schema/evidence.ts"
  "shared/schema/interconnect.ts"
  "shared/schema/jurisdictional-assessments.ts"
  "shared/schema/marketplace.ts"
  "shared/schema/neural.ts"
  "shared/schema/regulatoryVault.ts"
  "shared/schema/remediation.ts"
  "shared/schema/soc2-readiness.ts"
  "shared/schema/statutes.ts"
  "shared/schema/us-compliance.ts"
)

restored=0
not_found=0
already_exists=0

for path in "${TARGETS[@]}"; do
  if [ -e "$path" ]; then
    already_exists=$((already_exists+1))
    continue
  fi
  # Find most recent commit on any ref that has this file
  commit=$(git --no-optional-locks log --all --pretty=format:"%H" -- "$path" 2>/dev/null | head -1)
  if [ -z "$commit" ]; then
    echo "NOT_FOUND: $path"
    not_found=$((not_found+1))
    continue
  fi
  mkdir -p "$(dirname "$path")"
  if git --no-optional-locks show "${commit}:${path}" > "$path" 2>/dev/null; then
    restored=$((restored+1))
  else
    rm -f "$path"
    echo "RESTORE_FAILED: $path (commit $commit)"
    not_found=$((not_found+1))
  fi
done

echo ""
echo "Restored: $restored, Not found: $not_found, Already existed: $already_exists"
