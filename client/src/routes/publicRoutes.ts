import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import type { RouteConfig } from "./index";

const LandingDatabox = lazy(() => import("@/pages/public/LandingDatabox"));
const Login = lazy(() => import("@/pages/Login"));
const Pricing = lazy(() => import("@/pages/public/Pricing"));
const FreeScanner = lazy(() => import("@/pages/public/FreeScanner"));
const VerifyHashDemo = lazy(() => import("@/pages/public/VerifyHashDemo"));
const ProductTourPage = lazy(() => import("@/pages/public/ProductTourPage"));
const AuditorVerificationPortal = lazy(() => import("@/pages/public/AuditorVerificationPortal"));
const ComplianceScorecardPage = lazy(() => import("@/pages/public/ComplianceScorecardPage"));
const Blog = lazy(() => import("@/pages/public/Blog"));
const BlogPostPage = lazy(() => import("@/pages/public/BlogPostPage"));
const Insights = lazy(() => import("@/pages/public/Insights"));
const InsightWhitepaper = lazy(() => import("@/pages/public/InsightWhitepaperEnhanced"));
const InsightSullivanPrecedent = lazy(() => import("@/pages/public/InsightSullivanPrecedent"));
const InsightNextFTX = lazy(() => import("@/pages/public/InsightNextFTX"));
const InsightOpenStandards = lazy(() => import("@/pages/public/InsightOpenStandards"));
const InsightOpenStandardsWhitepaper = lazy(() => import("@/pages/public/InsightOpenStandardsWhitepaper"));
const InsightGreatReversal = lazy(() => import("@/pages/public/InsightGreatReversal"));
const InsightBanksCryptoReversal = lazy(() => import("@/pages/public/InsightBanksCryptoReversal"));
const DoraMicaWhitepaper = lazy(() => import("@/pages/public/DoraMicaWhitepaper"));
const InsightGoverningAutonomousEnterprise = lazy(() => import("@/pages/public/InsightGoverningAutonomousEnterprise"));
const InsightEsmaSec = lazy(() => import("@/pages/public/InsightEsmaSec"));
const InsightLayer5Fragmentation = lazy(() => import("@/pages/public/InsightLayer5Fragmentation"));
const InsightMerkleTreeAudit = lazy(() => import("@/pages/public/InsightMerkleTreeAudit"));
const InsightTransatlanticCartography = lazy(() => import("@/pages/public/InsightTransatlanticCartography"));
const InsightMathematicsOfDeletion = lazy(() => import("@/pages/public/InsightMathematicsOfDeletion"));
const InsightDoraIsHere = lazy(() => import("@/pages/public/InsightDoraIsHere"));
const InsightCorporateShield = lazy(() => import("@/pages/public/InsightCorporateShield"));
const InsightDOInsurance = lazy(() => import("@/pages/public/InsightDOInsurance"));
const InsightSigningTheConfession = lazy(() => import("@/pages/public/InsightSigningTheConfession"));
const InsightBeyondSpreadsheet = lazy(() => import("@/pages/public/InsightBeyondSpreadsheet"));
const InsightCheckboxCompliance = lazy(() => import("@/pages/public/InsightCheckboxCompliance"));
const InsightAuditorsLie = lazy(() => import("@/pages/public/InsightAuditorsLie"));
const InsightSovereignKey = lazy(() => import("@/pages/public/InsightSovereignKey"));
const InsightTruthLayer = lazy(() => import("@/pages/public/InsightTruthLayer"));
const InsightZeroKnowledgeAudit = lazy(() => import("@/pages/public/InsightZeroKnowledgeAudit"));
const InsightUnauditableAgent = lazy(() => import("@/pages/public/InsightUnauditableAgent"));
const InsightAutonomousLiability = lazy(() => import("@/pages/public/InsightAutonomousLiability"));
const InsightIdentitySprawl = lazy(() => import("@/pages/public/InsightIdentitySprawl"));
const InsightRightToForgotten = lazy(() => import("@/pages/public/InsightRightToForgotten"));
const InsightCrossBorderBomb = lazy(() => import("@/pages/public/InsightCrossBorderBomb"));
const InsightProofOfDeletion = lazy(() => import("@/pages/public/InsightProofOfDeletion"));
const InsightCSuiteNegligence = lazy(() => import("@/pages/public/InsightCSuiteNegligence"));
const InsightCEOFallGuy = lazy(() => import("@/pages/public/InsightCEOFallGuy"));
const InsightLiabilityOfSilence = lazy(() => import("@/pages/public/InsightLiabilityOfSilence"));
const InsightBoardroomDisconnect = lazy(() => import("@/pages/public/InsightBoardroomDisconnect"));
const InsightStaticBinders = lazy(() => import("@/pages/public/InsightStaticBinders"));
const InsightSamplingNotSecurity = lazy(() => import("@/pages/public/InsightSamplingNotSecurity"));
const InsightFreshnessFallacy = lazy(() => import("@/pages/public/InsightFreshnessFallacy"));
const InsightFIPS1402 = lazy(() => import("@/pages/public/InsightFIPS1402"));
const InsightIdentityVsRole = lazy(() => import("@/pages/public/InsightIdentityVsRole"));
const InsightFunctionalErasure = lazy(() => import("@/pages/public/InsightFunctionalErasure"));
const InsightCryptographicLifeSupport = lazy(() => import("@/pages/public/InsightCryptographicLifeSupport"));
const InsightAgenticDataPoisoning = lazy(() => import("@/pages/public/InsightAgenticDataPoisoning"));
const InsightPoisonedFeedbackLoop = lazy(() => import("@/pages/public/InsightPoisonedFeedbackLoop"));
const InsightKillSwitches = lazy(() => import("@/pages/public/InsightKillSwitches"));
const InsightCCPACurePeriod = lazy(() => import("@/pages/public/InsightCCPACurePeriod"));
const InsightDarkPatterns = lazy(() => import("@/pages/public/InsightDarkPatterns"));
const InsightDataMinimization = lazy(() => import("@/pages/public/InsightDataMinimization"));
const InsightADMT = lazy(() => import("@/pages/public/InsightADMT"));
const InsightSupplyChainContamination = lazy(() => import("@/pages/public/InsightSupplyChainContamination"));
const ROICalculator = lazy(() => import("@/pages/public/ROICalculator"));
const RequestDemo = lazy(() => import("@/pages/public/RequestDemo"));
const DemoAccess = lazy(() => import("@/pages/public/DemoAccess"));
const Waitlist = lazy(() => import("@/pages/public/Waitlist"));
const TrialSignup = lazy(() => import("@/pages/public/TrialSignup"));
const TrialDashboard = lazy(() => import("@/pages/public/TrialDashboard"));
const DSARPortal = lazy(() => import("@/pages/public/DSARPortal"));
const PrivacyPolicy = lazy(() => import("@/pages/public/legal/PrivacyPolicy"));
const Terms = lazy(() => import("@/pages/public/legal/Terms"));
const SLA = lazy(() => import("@/pages/public/legal/SLA"));
const LicensingFAQ = lazy(() => import("@/pages/public/legal/LicensingFAQ"));
const InvestorMetrics = lazy(() => import("@/pages/public/InvestorMetrics"));
const CookiePolicy = lazy(() => import("@/pages/public/legal/CookiePolicy"));
const SubProcessorRegistry = lazy(() => import("@/pages/public/legal/SubProcessorRegistry"));
const Subprocessors = lazy(() => import("@/pages/public/legal/Subprocessors"));
const About = lazy(() => import("@/pages/public/About"));
const AITransparency = lazy(() => import("@/pages/public/legal/AITransparency"));
const ComplianceGuide = lazy(() => import("@/pages/public/ComplianceGuide"));
const SecurityPosture = lazy(() => import("@/pages/security/SecurityPosture"));
const SecurityArchitecture = lazy(() => import("@/pages/security/SecurityArchitecture"));
const CompliancePublic = lazy(() => import("@/pages/compliance/CompliancePublic"));
const EnterpriseSSOGuide = lazy(() => import("@/pages/public/EnterpriseSSOGuide"));
const GDPRGuide = lazy(() => import("@/pages/guides/GDPRGuide"));
const CCPAGuide = lazy(() => import("@/pages/guides/CCPAGuide"));
const HIPAAGuide = lazy(() => import("@/pages/guides/HIPAAGuide"));
const QualificationQuiz = lazy(() => import("@/pages/public/QualificationQuiz"));
const ConsultationBooking = lazy(() => import("@/pages/public/ConsultationBooking"));
const ComplianceGapAssessment = lazy(() => import("@/pages/compliance/ComplianceGapAssessment"));
const RegulatoryDeadlines = lazy(() => import("@/pages/regulatory/RegulatoryDeadlines"));
const PilotSignup = lazy(() => import("@/pages/public/PilotSignup"));
const PenaltyCalculator = lazy(() => import("@/pages/compliance/PenaltyCalculator"));
const ComplianceCalculator = lazy(() => import("@/pages/compliance/ComplianceCalculator"));
const PartnerCommissionCalculator = lazy(() => import("@/pages/public/PartnerCommissionCalculator"));
const IndustryLanding = lazy(() => import("@/pages/public/IndustryLanding"));
const DemoHub = lazy(() => import("@/pages/public/DemoHub"));
const MicaReadinessLanding = lazy(() => import("@/pages/public/MicaReadinessLanding"));
const MicaReadinessDemo = lazy(() => import("@/pages/demos/MicaReadinessDemo"));
const MicaAssessment = lazy(() => import("@/pages/public/MicaAssessment"));
const StablecoinReserveDemo = lazy(() => import("@/pages/demos/StablecoinReserveDemo"));
const DoraResilienceDemo = lazy(() => import("@/pages/demos/DoraResilienceDemo"));
const VaspLicensingDemo = lazy(() => import("@/pages/demos/VaspLicensingDemo"));
const TravelRuleDemo = lazy(() => import("@/pages/demos/TravelRuleDemo"));
const SmartContractAuditDemo = lazy(() => import("@/pages/demos/SmartContractAuditDemo"));
const DaoGovernanceDemo = lazy(() => import("@/pages/demos/DaoGovernanceDemo"));
const OccCustodyReadinessDemo = lazy(() => import("@/pages/demos/OccCustodyReadinessDemo"));
const BankCryptoIntegrationDemo = lazy(() => import("@/pages/demos/BankCryptoIntegrationDemo"));
const Nist80057KeyManagementDemo = lazy(() => import("@/pages/demos/Nist80057KeyManagementDemo"));
const LiveBlockchainAnchoringDemo = lazy(() => import("@/pages/demos/LiveBlockchainAnchoringDemo"));
const CapacityDashboard = lazy(() => import("@/pages/demos/CapacityDashboard"));
const RegionalDemos = lazy(() => import("@/pages/demos/RegionalDemos"));
const AutomatedProgramDemo = lazy(() => import("@/pages/demos/AutomatedProgramDemo"));
const PolicyGenerationDemo = lazy(() => import("@/pages/demos/PolicyGenerationDemo"));
const DataInventoryDemo = lazy(() => import("@/pages/demos/DataInventoryDemo"));
const ThirdPartyRiskDemo = lazy(() => import("@/pages/demos/ThirdPartyRiskDemo"));
const DSARAutomationDemo = lazy(() => import("@/pages/demos/DSARAutomationDemo"));
const IncidentResponseDemo = lazy(() => import("@/pages/demos/IncidentResponseDemo"));
const RegulatoryCollisionDemo = lazy(() => import("@/pages/demos/RegulatoryCollisionDemo"));
const ComplianceAssessmentDemo = lazy(() => import("@/pages/demos/ComplianceAssessmentDemo"));
const ConsentCenterDemo = lazy(() => import("@/pages/demos/ConsentCenterDemo"));
const AuditReportDemo = lazy(() => import("@/pages/demos/AuditReportDemo"));
const WalletScreeningDemo = lazy(() => import("@/pages/demos/WalletScreeningDemo"));
const ChainStatus = lazy(() => import("@/pages/blockchain/ChainStatus"));
const Activate = lazy(() => import("@/pages/public/Activate"));
const ComplianceGuidanceHub = lazy(() => import("@/pages/guidance/ComplianceGuidanceHub"));
const PublicRoadmap = lazy(() => import("@/pages/public/PublicRoadmap"));
const CompetitiveComparison = lazy(() => import("@/pages/public/CompetitiveComparison"));
const CaseStudies = lazy(() => import("@/pages/public/CaseStudies"));
const HalogateTrust = lazy(() => import("@/pages/public/HalogateTrust"));
const ComplianceJourneyCaseStudy = lazy(() => import("@/pages/public/ComplianceJourneyCaseStudy"));
const RegulatoryNews = lazy(() => import("@/pages/public/RegulatoryNews"));
const IntegrationDirectory = lazy(() => import("@/pages/public/IntegrationDirectory"));
const GuidedTour = lazy(() => import("@/pages/public/GuidedTour"));
const ResellerClientForm = lazy(() => import("@/pages/partner-portal/ResellerClientForm"));
const PublicPrivacyPortal = lazy(() => import("@/pages/privacy/PublicPrivacyPortal"));
const TrustCenter = lazy(() => import("@/pages/trust/TrustCenter"));
const PublicTrustCenter = lazy(() => import("@/pages/trust/PublicTrustCenter"));
const DuskCompliance = lazy(() => import("@/pages/blockchain/DuskCompliance"));
const DuskPartnership = lazy(() => import("@/pages/blockchain/DuskPartnership"));
const ChainPartnerships = lazy(() => import("@/pages/blockchain/ChainPartnerships"));
const PartnerProgram = lazy(() => import("@/pages/public/PartnerProgram"));
const PartnerApply = lazy(() => import("@/pages/public/PartnerApply"));
const PartnerShowcase = lazy(() => import("@/pages/public/PartnerShowcase"));
const SystemsIntegrationDemo = lazy(() => import("@/pages/public/SystemsIntegrationDemo"));
const OccCryptoCustodyAuditProgram = lazy(() => import("@/pages/blockchain/OccCryptoCustodyAuditProgram"));
const SalesBattlecard = lazy(() => import("@/pages/public/SalesBattlecard"));
const ChainNetworksDashboard = lazy(() => import("@/pages/blockchain/ChainNetworksDashboard"));
const AuditorVerificationGuide = lazy(() => import("@/pages/public/AuditorVerificationGuide"));
const VerifyWidgetDemo = lazy(() => import("@/pages/public/VerifyWidgetDemo"));

export const publicRoutes: RouteConfig[] = [
  { path: "/", component: LandingDatabox, category: "public" },
  { path: "/login", component: Login, category: "public" },
  { path: "/mica-readiness", component: MicaReadinessLanding, category: "public" },
  { path: "/pricing", component: Pricing, category: "public" },
  { path: "/free-scanner", component: FreeScanner, category: "public" },
  { path: "/verify-hash", component: VerifyHashDemo, category: "public" },
  { path: "/product-tour", component: ProductTourPage, category: "public" },
  { path: "/compliance-scorecard", component: ComplianceScorecardPage, category: "public" },
  { path: "/blog", component: Blog, category: "public" },
  { path: "/blog/:slug", component: BlogPostPage, category: "public" },
  { path: "/insights", component: Insights, category: "public" },
  { path: "/insights/whitepaper", component: InsightWhitepaper, category: "public" },
  { path: "/insights/sullivan-precedent", component: InsightSullivanPrecedent, category: "public" },
  { path: "/insights/next-ftx", component: InsightNextFTX, category: "public" },
  { path: "/insights/open-standards-opportunity", component: InsightOpenStandards, category: "public" },
  { path: "/insights/open-standards-whitepaper", component: InsightOpenStandardsWhitepaper, category: "public" },
  { path: "/insights/great-reversal", component: InsightGreatReversal, category: "public" },
  { path: "/insights/banks-crypto-reversal", component: InsightBanksCryptoReversal, category: "public" },
  { path: "/insights/dora-mica-whitepaper", component: DoraMicaWhitepaper, category: "public" },
  { path: "/insights/governing-autonomous-enterprise", component: InsightGoverningAutonomousEnterprise, category: "public" },
  { path: "/insights/esma-sec-convergence", component: InsightEsmaSec, category: "public" },
  { path: "/insights/layer-5-fragmentation", component: InsightLayer5Fragmentation, category: "public" },
  { path: "/insights/merkle-tree-audit-defense", component: InsightMerkleTreeAudit, category: "public" },
  { path: "/insights/transatlantic-cartography", component: InsightTransatlanticCartography, category: "public" },
  { path: "/insights/why-screenshots-are-not-evidence", component: InsightWhitepaper, category: "public" },
  { path: "/insights/mathematics-of-deletion", component: InsightMathematicsOfDeletion, category: "public" },
  { path: "/insights/dora-is-here", component: InsightDoraIsHere, category: "public" },
  { path: "/insights/corporate-shield-liability", component: InsightCorporateShield, category: "public" },
  { path: "/insights/do-insurance-gaps", component: InsightDOInsurance, category: "public" },
  { path: "/insights/signing-the-confession", component: InsightSigningTheConfession, category: "public" },
  { path: "/insights/beyond-the-spreadsheet", component: InsightBeyondSpreadsheet, category: "public" },
  { path: "/insights/checkbox-compliance-ransomware", component: InsightCheckboxCompliance, category: "public" },
  { path: "/insights/the-auditors-lie", component: InsightAuditorsLie, category: "public" },
  { path: "/insights/sovereign-key-orchestration", component: InsightSovereignKey, category: "public" },
  { path: "/insights/the-truth-layer", component: InsightTruthLayer, category: "public" },
  { path: "/insights/zero-knowledge-audit", component: InsightZeroKnowledgeAudit, category: "public" },
  { path: "/insights/unauditable-agent", component: InsightUnauditableAgent, category: "public" },
  { path: "/insights/autonomous-liability", component: InsightAutonomousLiability, category: "public" },
  { path: "/insights/identity-sprawl-nhi", component: InsightIdentitySprawl, category: "public" },
  { path: "/insights/right-to-be-forgotten-myth", component: InsightRightToForgotten, category: "public" },
  { path: "/insights/cross-border-data-transfers", component: InsightCrossBorderBomb, category: "public" },
  { path: "/insights/proof-of-deletion-mandate", component: InsightProofOfDeletion, category: "public" },
  { path: "/insights/csuite-negligence", component: InsightCSuiteNegligence, category: "public" },
  { path: "/insights/ceo-fall-guy", component: InsightCEOFallGuy, category: "public" },
  { path: "/insights/liability-of-silence", component: InsightLiabilityOfSilence, category: "public" },
  { path: "/insights/boardroom-disconnect", component: InsightBoardroomDisconnect, category: "public" },
  { path: "/insights/static-binders", component: InsightStaticBinders, category: "public" },
  { path: "/insights/sampling-not-security", component: InsightSamplingNotSecurity, category: "public" },
  { path: "/insights/freshness-fallacy", component: InsightFreshnessFallacy, category: "public" },
  { path: "/insights/fips-1402-level-3", component: InsightFIPS1402, category: "public" },
  { path: "/insights/identity-vs-role", component: InsightIdentityVsRole, category: "public" },
  { path: "/insights/functional-erasure", component: InsightFunctionalErasure, category: "public" },
  { path: "/insights/cryptographic-life-support", component: InsightCryptographicLifeSupport, category: "public" },
  { path: "/insights/agentic-data-poisoning", component: InsightAgenticDataPoisoning, category: "public" },
  { path: "/insights/poisoned-feedback-loop", component: InsightPoisonedFeedbackLoop, category: "public" },
  { path: "/insights/kill-switches-agents", component: InsightKillSwitches, category: "public" },
  { path: "/insights/ccpa-cure-period-dead", component: InsightCCPACurePeriod, category: "public" },
  { path: "/insights/dark-patterns-data", component: InsightDarkPatterns, category: "public" },
  { path: "/insights/data-minimization-mandate", component: InsightDataMinimization, category: "public" },
  { path: "/insights/automated-decision-making", component: InsightADMT, category: "public" },
  { path: "/insights/supply-chain-contamination", component: InsightSupplyChainContamination, category: "public" },
  { path: "/roi-calculator", component: ROICalculator, category: "public" },
  { path: "/request-demo", component: RequestDemo, category: "public" },
  { path: "/demo/:token", component: DemoAccess, category: "public" },
  { path: "/waitlist", component: Waitlist, category: "public" },
  { path: "/trial-signup", component: TrialSignup, category: "public" },
  { path: "/trial-dashboard", component: TrialDashboard, category: "public" },
  { path: "/dsar-portal", component: DSARPortal, category: "public" },
  { path: "/dsar-portal/:token", component: DSARPortal, category: "public" },
  { path: "/privacy-policy", component: PrivacyPolicy, category: "public" },
  { path: "/terms", component: Terms, category: "public" },
  { path: "/sla", component: SLA, category: "public" },
  { path: "/licensing-faq", component: LicensingFAQ, category: "public" },
  { path: "/metrics", component: InvestorMetrics, category: "public" },
  { path: "/cookie-policy", component: CookiePolicy, category: "public" },
  { path: "/subprocessor-registry", component: SubProcessorRegistry, category: "public" },
  { path: "/subprocessors", component: Subprocessors, category: "public" },
  { path: "/about", component: About, category: "public" },
  { path: "/ai-transparency", component: AITransparency, category: "public" },
  { path: "/compliance-guide", component: ComplianceGuide, category: "public" },
  { path: "/qualification", component: QualificationQuiz, category: "public" },
  { path: "/consultation", component: ConsultationBooking, category: "public" },
  { path: "/compliance-gap-assessment", component: ComplianceGapAssessment, category: "public" },
  { path: "/regulatory-deadlines", component: RegulatoryDeadlines, category: "public" },
  { path: "/pilot", component: PilotSignup, category: "public" },
  { path: "/penalty-calculator", component: PenaltyCalculator, category: "public" },
  { path: "/compliance-calculator", component: ComplianceCalculator, category: "public" },
  { path: "/partner-commission-calculator", component: PartnerCommissionCalculator, category: "public" },
  { path: "/industry/:type", component: IndustryLanding, category: "public" },
  { path: "/demos", component: DemoHub, category: "public" },
  { path: "/demos/mica-readiness", component: MicaReadinessDemo, category: "public" },
  { path: "/mica-assessment", component: MicaAssessment, category: "public" },
  { path: "/demos/stablecoin-reserve", component: StablecoinReserveDemo, category: "public" },
  { path: "/demos/dora-resilience", component: DoraResilienceDemo, category: "public" },
  { path: "/demos/vasp-licensing", component: VaspLicensingDemo, category: "public" },
  { path: "/demos/travel-rule", component: TravelRuleDemo, category: "public" },
  { path: "/demos/smart-contract-audit", component: SmartContractAuditDemo, category: "public" },
  { path: "/demos/dao-governance", component: DaoGovernanceDemo, category: "public" },
  { path: "/demos/blockchain-compliance", component: DemoHub, category: "public" },
  { path: "/demos/occ-custody-readiness", component: OccCustodyReadinessDemo, category: "public" },
  { path: "/occ-crypto-custody-audit-program", component: OccCryptoCustodyAuditProgram, category: "public" },
  { path: "/demos/bank-crypto-integration", component: BankCryptoIntegrationDemo, category: "public" },
  { path: "/demos/nist-key-management", component: Nist80057KeyManagementDemo, category: "public" },
  { path: "/demos/blockchain-anchoring", component: LiveBlockchainAnchoringDemo, category: "public" },
  { path: "/demos/capacity", component: CapacityDashboard, category: "public" },
  { path: "/demos/regional", component: RegionalDemos, category: "public" },
  { path: "/demos/automated-program", component: AutomatedProgramDemo, category: "public" },
  { path: "/demos/policy-generation", component: PolicyGenerationDemo, category: "public" },
  { path: "/demos/data-inventory", component: DataInventoryDemo, category: "public" },
  { path: "/demos/third-party-risk", component: ThirdPartyRiskDemo, category: "public" },
  { path: "/demos/dsar-automation", component: DSARAutomationDemo, category: "public" },
  { path: "/demos/incident-response", component: IncidentResponseDemo, category: "public" },
  { path: "/demos/regulatory-collision", component: RegulatoryCollisionDemo, category: "public" },
  { path: "/demos/compliance-assessment", component: ComplianceAssessmentDemo, category: "public" },
  { path: "/demos/consent-management", component: ConsentCenterDemo, category: "public" },
  { path: "/demos/audit-report", component: AuditReportDemo, category: "public" },
  { path: "/demos/capacity-dashboard", component: CapacityDashboard, category: "public" },
  { path: "/demos/live-anchoring", component: LiveBlockchainAnchoringDemo, category: "public" },
  { path: "/demos/wallet-screening", component: WalletScreeningDemo, category: "public" },
  { path: "/chain-networks", component: ChainNetworksDashboard, category: "public" },
  { path: "/chain-status", component: ChainStatus, category: "public" },
  { path: "/activate", component: Activate, category: "public" },
  { path: "/security-posture", component: SecurityPosture, category: "public" },
  { path: "/security", component: SecurityArchitecture, category: "public" },
  { path: "/compliance", component: CompliancePublic, category: "public" },
  { path: "/enterprise-sso", component: EnterpriseSSOGuide, category: "public" },
  { path: "/guidance", component: ComplianceGuidanceHub, category: "public" },
  { path: "/guides/gdpr", component: GDPRGuide, category: "public" },
  { path: "/guides/ccpa", component: CCPAGuide, category: "public" },
  { path: "/guides/hipaa", component: HIPAAGuide, category: "public" },
  { path: "/compare", component: CompetitiveComparison, category: "public" },
  { path: "/case-studies", component: CaseStudies, category: "public" },
  { path: "/case-studies/compliance-journey", component: ComplianceJourneyCaseStudy, category: "public" },
  { path: "/trust", component: HalogateTrust, category: "public" },
  { path: "/trust-center", component: HalogateTrust, category: "public" },
  { path: "/verify", component: AuditorVerificationPortal, category: "public" },
  { path: "/guided-tour", component: GuidedTour, category: "public" },
  { path: "/roadmap", component: PublicRoadmap, category: "public" },
  { path: "/regulatory-news", component: RegulatoryNews, category: "public" },
  { path: "/integrations", component: IntegrationDirectory, category: "public" },
  { path: "/reseller/submit-client", component: ResellerClientForm, category: "public" },
  { path: "/portal/:orgSlug", component: PublicPrivacyPortal, category: "public" },
  { path: "/trust-center/:orgSlug", component: TrustCenter, category: "public" },
  { path: "/trust/:slug", component: PublicTrustCenter, category: "public" },
  { path: "/dusk-compliance", component: DuskCompliance, category: "public" },
  { path: "/dusk-partnership", component: DuskPartnership, category: "public" },
  { path: "/chain-partnerships", component: ChainPartnerships, category: "public" },
  { path: "/partner-program", component: PartnerProgram, category: "public" },
  { path: "/partners/apply", component: PartnerApply, category: "public" },
  { path: "/partners/showcase", component: PartnerShowcase, category: "public" },
  { path: "/systems-integration-demo", component: SystemsIntegrationDemo, category: "public" },
  { path: "/policy-generation-demo", component: PolicyGenerationDemo, category: "public" },
  { path: "/automated-program-demo", component: AutomatedProgramDemo, category: "public" },
  { path: "/data-inventory-demo", component: DataInventoryDemo, category: "public" },
  { path: "/compliance-assessment-demo", component: ComplianceAssessmentDemo, category: "public" },
  { path: "/incident-response-demo", component: IncidentResponseDemo, category: "public" },
  { path: "/third-party-risk-demo", component: ThirdPartyRiskDemo, category: "public" },
  { path: "/regulatory-collision-demo", component: RegulatoryCollisionDemo, category: "public" },
  { path: "/consent-center-demo", component: ConsentCenterDemo, category: "public" },
  { path: "/audit-report-demo", component: AuditReportDemo, category: "public" },
  { path: "/wallet-screening-demo", component: WalletScreeningDemo, category: "public" },
  { path: "/dsar-automation-demo", component: DSARAutomationDemo, category: "public" },
  { path: "/auditor-guide", component: AuditorVerificationGuide, category: "public" },
  { path: "/verify-widget", component: VerifyWidgetDemo, category: "public" },
];
