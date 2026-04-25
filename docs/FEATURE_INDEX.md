# Halogate Feature Index

**Complete mapping of all features, AWS services, and their interconnections**

Last Updated: 2026-01-24

---

## Quick Navigation

- [AWS Services (28 integrated)](#aws-services)
- [Core Compliance Features](#core-compliance-features)
- [Data Privacy Features](#data-privacy-features)
- [Risk & Security Features](#risk--security-features)
- [Vendor & Third-Party Management](#vendor--third-party-management)
- [Training & Documentation](#training--documentation)
- [Blockchain & Crypto Compliance](#blockchain--crypto-compliance)
- [Feature Interconnections](#feature-interconnections)

---

## AWS Services

### Security & Compliance (7 services)

| Service              | File Location                         | API Routes                    | Purpose                                     | Related Features                                          |
| -------------------- | ------------------------------------- | ----------------------------- | ------------------------------------------- | --------------------------------------------------------- |
| **AWS Macie**        | `server/aws/awsMacieService.ts`       | `/api/data-discovery/macie/*` | Automated PII/sensitive data discovery      | → Data Inventory<br>→ Data Discovery<br>→ DSAR Processing |
| **AWS GuardDuty**    | `server/aws/awsGuardDutyService.ts`   | N/A                           | Intelligent threat detection                | → Security Incidents<br>→ Breach Management               |
| **AWS Security Hub** | `server/aws/awsSecurityHubService.ts` | N/A                           | Centralized security & compliance dashboard | → Compliance Scoring<br>→ Security Assessments            |
| **AWS Config**       | `server/aws/awsConfigService.ts`      | N/A                           | Continuous compliance monitoring            | → Audit Readiness<br>→ Configuration Management           |
| **AWS Inspector**    | `server/aws/awsInspectorService.ts`   | N/A                           | Automated vulnerability scanning            | → Vulnerability Management<br>→ Risk Register             |
| **AWS CloudTrail**   | `server/aws/awsCloudTrailService.ts`  | N/A                           | API activity logging                        | → Audit Logs<br>→ Compliance Evidence                     |
| **AWS WAF**          | `server/services/awsWafService.ts`    | N/A                           | Web application firewall                    | → Security Controls<br>→ Access Management                |

### AI/ML & Analytics (7 services)

| Service            | File Location                        | API Routes | Purpose                             | Related Features                                           |
| ------------------ | ------------------------------------ | ---------- | ----------------------------------- | ---------------------------------------------------------- |
| **AWS Bedrock**    | `server/aws/awsBedrockService.ts`    | N/A        | Foundation models for AI assistance | → Control Mapping<br>→ Policy Generation<br>→ Gap Analysis |
| **AWS Textract**   | `server/aws/awsTextractService.ts`   | N/A        | OCR & document analysis             | → Document Management<br>→ Evidence Collection             |
| **AWS Comprehend** | `server/aws/awsComprehendService.ts` | N/A        | NLP for PII detection               | → Data Classification<br>→ Redaction                       |
| **AWS QuickSight** | `server/aws/awsQuickSightService.ts` | N/A        | Business intelligence dashboards    | → Compliance Reporting<br>→ Analytics                      |
| **AWS Athena**     | `server/aws/awsAthenaService.ts`     | N/A        | SQL queries on S3 audit logs        | → Audit Analysis<br>→ Compliance Queries                   |
| **AWS Glue**       | `server/aws/awsGlueService.ts`       | N/A        | ETL service & data catalog          | → Data Inventory<br>→ Data Lineage                         |
| **AWS X-Ray**      | `server/aws/awsXRayService.ts`       | N/A        | Distributed tracing                 | → Performance Monitoring<br>→ System Health                |

### Infrastructure & Serverless (9 services)

| Service                | File Location                           | API Routes | Purpose                | Related Features                                                      |
| ---------------------- | --------------------------------------- | ---------- | ---------------------- | --------------------------------------------------------------------- |
| **AWS S3**             | `server/awsS3Service.ts`                | N/A        | Document storage       | → Evidence Storage<br>→ Audit Exports<br>→ Report Archives            |
| **AWS SES**            | `server/awsSESService.ts`               | N/A        | Email notifications    | → DSAR Confirmations<br>→ Breach Alerts<br>→ Compliance Notifications |
| **AWS Lambda**         | `server/aws/awsLambdaService.ts`        | N/A        | Serverless compute     | → Background Jobs<br>→ Event Processing                               |
| **AWS Step Functions** | `server/aws/awsStepFunctionsService.ts` | N/A        | Workflow orchestration | → Compliance Workflows<br>→ Playbook Automation                       |
| **AWS EventBridge**    | `server/aws/awsEventBridgeService.ts`   | N/A        | Event-driven triggers  | → Automation Rules<br>→ Scheduled Tasks                               |
| **AWS SNS**            | `server/aws/awsSNSService.ts`           | N/A        | Push notifications     | → Real-time Alerts<br>→ Mobile Notifications                          |
| **AWS SQS**            | `server/aws/awsSQSService.ts`           | N/A        | Message queuing        | → DSAR Queue<br>→ Async Processing                                    |
| **AWS AppSync**        | `server/aws/awsAppSyncService.ts`       | N/A        | GraphQL real-time API  | → Live Dashboards<br>→ Real-time Updates                              |
| **AWS DocumentDB**     | `server/aws/awsDocumentDBService.ts`    | N/A        | MongoDB-compatible DB  | → Document Storage<br>→ Flexible Schema                               |

### Identity & Encryption (3 services)

| Service                 | File Location                       | API Routes | Purpose               | Related Features                                         |
| ----------------------- | ----------------------------------- | ---------- | --------------------- | -------------------------------------------------------- |
| **AWS Cognito**         | `server/aws/awsCognitoService.ts`   | N/A        | User pool management  | → User Authentication<br>→ Multi-tenant Auth             |
| **AWS KMS**             | `server/kmsManagement.ts`           | N/A        | Key management & BYOK | → Encryption<br>→ Crypto-shredding<br>→ Tenant Isolation |
| **AWS Secrets Manager** | `server/services/secretsManager.ts` | N/A        | Secure secret storage | → API Keys<br>→ Credentials<br>→ Configuration           |

### Data Streaming (1 service)

| Service         | File Location                     | API Routes | Purpose                  | Related Features                                |
| --------------- | --------------------------------- | ---------- | ------------------------ | ----------------------------------------------- |
| **AWS Kinesis** | `server/aws/awsKinesisService.ts` | N/A        | Real-time data streaming | → Blockchain Events<br>→ Transaction Monitoring |

### Content Delivery (1 service)

| Service            | File Location                             | API Routes | Purpose        | Related Features                           |
| ------------------ | ----------------------------------------- | ---------- | -------------- | ------------------------------------------ |
| **AWS CloudFront** | `server/services/awsCloudFrontService.ts` | N/A        | CDN & security | → Report Distribution<br>→ WAF Integration |

### Multi-Tenant Isolation

| Service            | File Location                    | Purpose                      | Related Features                                                  |
| ------------------ | -------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| **Tenant Context** | `server/aws/awsTenantContext.ts` | Cross-AWS resource isolation | → All AWS Services<br>→ Data Segregation<br>→ Security Boundaries |

---

## Core Compliance Features

### 1. Control Mapping & Validation System

**NEW - Recently Built**

**Primary Files**:

- `server/services/controlValidationService.ts` - Validation logic & routing
- `server/services/controlImportService.ts` - CSV import & AI mapping
- `server/services/frameworkVersionService.ts` - Framework version tracking
- `server/services/expertReviewService.ts` - Expert review workflow
- `server/scripts/initializeValidationSystem.ts` - System initialization
- `server/scripts/testValidationSystem.ts` - End-to-end testing

**Database Tables**:

- `control_mappings` - AI-generated mappings with confidence scores
- `control_mapping_reviews` - Expert review decisions
- `control_mapping_audit_log` - Complete audit trail
- `mapping_validation_config` - Org-specific thresholds
- `framework_versions` - Framework version & staleness tracking
- `expert_credentials` - Reviewer qualifications

**API Endpoints**:

- `GET /api/controls/mappings/pending` - Mappings awaiting review
- `GET /api/controls/mappings/:mappingId` - Mapping with audit trail
- `GET /api/controls/mappings/statistics` - Validation statistics
- `POST /api/controls/mappings/:mappingId/review` - Submit expert review
- `GET /api/controls/reviews/my-queue` - Reviewer's queue
- `GET /api/frameworks/versions` - All frameworks with alerts
- `GET /api/frameworks/alerts/critical` - Critical framework alerts

**Key Features**:

- 55+ framework support (SOC2, ISO27001, GDPR, HIPAA, PCI-DSS, MiCA, DORA, etc.)
- AI-powered mapping with confidence scores (0-100%)
- Auto-approval threshold (default: 85%)
- Critical framework mandatory review
- Expert credential verification (CISSP, CISA, CISM, ISO27001_LA)
- Framework version staleness detection (365-day threshold)
- License tracking for paid frameworks
- Complete audit trail for all decisions
- CSV import with batch processing
- Gap analysis for low-confidence mappings

**Related Features**:
→ [Evidence Management](#8-evidence-management-system) - Link evidence to controls
→ [Compliance Controls](#compliance-controls) - Map to compliance frameworks
→ [RCSA](#11-rcsa-risk-and-control-self-assessment) - Control self-assessment
→ [Audit Readiness](#audit-readiness) - Prepare control evidence for audits

**Documentation**:

- `CONTROL_MAPPING_VALIDATION.md` - Complete setup & usage guide
- `server/test-data/control-mapping-validation-test.csv` - Sample test data

---

### 2. Compliance Controls & Framework Management

**Primary Files**:

- `server/routes.ts` (embedded routes)
- `server/templateLibrary/assessmentTemplates.ts`

**Database Tables**:

- `complianceControls` - Control definitions
- `controlAssessments` - Control testing & assessments
- `controlEvidence` - Evidence linked to controls
- `controlRecommendations` - AI-generated recommendations
- `evidenceControlLinks` - Many-to-many control-evidence links
- `frameworkControls` - Framework-specific controls

**API Endpoints**:

- `GET /api/compliance/controls` - List all controls
- `GET /api/compliance/controls/:id` - Control details with evidence
- `POST /api/compliance/controls/:id/assess` - Assess control effectiveness
- `GET /api/compliance/frameworks` - Supported frameworks

**Related Features**:
→ [Control Mapping](#1-control-mapping--validation-system) - Validate control mappings
→ [Evidence Management](#8-evidence-management-system) - Attach evidence
→ [RCSA](#11-rcsa-risk-and-control-self-assessment) - Self-assessment
→ [Audit Readiness](#audit-readiness) - Audit preparation

---

### 3. Audit Readiness & Evidence Collection

**Database Tables**:

- `auditReadinessScores` - Readiness scoring by framework
- `auditFindings` - Audit findings & remediation
- `auditUploads` - Auditor-provided documents
- `auditControlMappings` - Control-to-audit-item mapping
- `auditorExports` - Audit export packages

**API Endpoints**:

- `GET /api/audit-readiness` - Readiness score dashboard
- `GET /api/audit-readiness/evidence` - Evidence collection status
- `POST /api/audit-readiness/package` - Create audit package
- `GET /api/audit-readiness/findings` - Track findings

**Related Features**:
→ [Evidence Management](#8-evidence-management-system) - Collect evidence
→ [Compliance Controls](#2-compliance-controls--framework-management) - Control testing
→ [Control Mapping](#1-control-mapping--validation-system) - Framework alignment
→ [Document Versions](#13-document-version-management) - Version control

---

### 4. Compliance Calendar & Deadlines

**Database Tables**:

- `complianceCalendar` - Deadline tracking
- `complianceEvents` - Scheduled compliance activities

**API Endpoints**:

- `GET /api/compliance-calendar` - View calendar
- `POST /api/compliance-calendar/events` - Add compliance event
- `GET /api/compliance-calendar/upcoming` - Upcoming deadlines

**Related Features**:
→ [DSAR](#5-dsar-data-subject-access-request-system) - DSAR deadlines
→ [Breach Management](#6-breach-management-system) - Breach notification deadlines
→ [DPA Management](#8-dpa-data-processing-agreement-management) - DPA expiry
→ [Consent Management](#7-consent-management-system) - Consent expiry

---

## Data Privacy Features

### 5. DSAR (Data Subject Access Request) System

**Primary Files**:

- `server/routes/dsar.ts` - DSAR routes
- `server/services/dsarSlaMonitorService.ts` - SLA monitoring
- `server/services/dsarSlaScheduler.ts` - Automated SLA checks
- `server/operational-sops/dsar-verification.ts` - Verification procedures

**Database Tables**:

- `dsarRequests` - Request tracking & lifecycle
- `dsarResponseTemplates` - Response templates
- `dsarSlaConfig` - Jurisdiction-based SLA config
- `publicDsarRequests` - Public portal submissions

**API Endpoints**:

- `POST /api/dsar/public/submit` - Public submission (unauthenticated)
- `GET /api/dsar/requests` - List all DSARs (authenticated)
- `GET /api/dsar/requests/:id` - DSAR details
- `POST /api/dsar/requests/:id/process` - Process DSAR
- `GET /api/dsar/requests/:id/export` - Export subject data
- `GET /api/dsar/sla-status` - SLA compliance dashboard

**Key Features**:

- Public submission portal with email verification
- Multi-format export (JSON, CSV, ZIP)
- Jurisdiction-based SLA tracking (GDPR: 30 days, CCPA: 45 days)
- Real-time deadline monitoring
- Automated escalation (warning, critical, urgent)
- Response template library
- Blockchain disclosure option
- Redaction integration
- Audit logging

**Related Features**:
→ [Redaction System](#redaction-system) - PII redaction
→ [Data Inventory](#data-discovery--inventory) - Locate subject data
→ [Consent Management](#7-consent-management-system) - Consent withdrawal
→ [Audit Logs](#audit-logging) - DSAR activity tracking
→ [AWS SES](#infrastructure--serverless-9-services) - Email confirmations
→ [AWS Macie](#security--compliance-7-services) - PII discovery

---

### 6. Breach Management System

**Primary Files**:

- `server/services/breachSlaMonitorService.ts` - 72-hour GDPR tracking
- `server/services/breachSlaScheduler.ts` - Automated SLA escalation
- `server/operational-sops/regulatory-scanner.ts` - Regulatory requirements
- `server/seeds/incidentBreachSeed.ts` - Seed data

**Database Tables**:

- `breachIncidents` - Incident tracking
- `breachNotifications` - Notification records
- `breachNotificationRequirements` - Regulatory requirements
- `incidents` - General incident management
- `incidentEvidence` - Evidence collection
- `incidentTimeline` - Timeline tracking
- `incidentJurisdictions` - Geographic impact

**API Endpoints**:

- `POST /api/breach/incidents` - Create breach incident
- `GET /api/breach/incidents/:id` - Breach details
- `POST /api/breach/incidents/:id/notify` - Notify authorities
- `GET /api/breach/sla-status` - 72-hour countdown status
- `GET /api/breach/requirements/:jurisdiction` - Notification requirements

**Key Features**:

- GDPR Article 33 compliance (72-hour deadline)
- Multi-tier escalation (48hrs warning, 60hrs critical, 68hrs urgent)
- Authority notification tracking
- Impact assessment & fine calculation
- Breach classification (data types, affected individuals)
- Evidence collection integration
- Timeline documentation
- Regulatory engagement tracking

**Related Features**:
→ [Incident Management](#incident-management) - General incident tracking
→ [Evidence Management](#8-evidence-management-system) - Collect breach evidence
→ [Risk Register](#9-privacy-risk-assessment--risk-register) - Document risk
→ [Regulatory Engagement](#regulatory-engagement) - Authority communication
→ [AWS SES](#infrastructure--serverless-9-services) - Breach notifications
→ [AWS GuardDuty](#security--compliance-7-services) - Threat detection

---

### 7. Consent Management System

**Primary Files**:

- `server/services/consentExpiryMonitorService.ts` - Expiry monitoring
- `server/services/consentExpiryScheduler.ts` - Automated expiry checks

**Database Tables**:

- `consentRecords` - Core consent tracking
- `consentPreferences` - User preferences by category
- `consentIntegrations` - Third-party platform integrations
- `consentActivityLog` - Consent audit trail
- `biometricConsents` - Biometric data consent
- `cookieConsents` - Cookie consent records
- `geoConsentRules` - Geographic consent rules
- `cmsConsentPolicies` - CMS policy configuration
- `cmsConsentRecords` - CMS-managed consents

**API Endpoints**:

- `POST /api/consent/grant` - Grant consent
- `POST /api/consent/withdraw` - Withdraw consent
- `GET /api/consent/user/:userId` - User consent status
- `GET /api/consent/expiring` - Expiring consents
- `POST /api/consent/renew` - Renew consent

**Key Features**:

- Multi-purpose tracking (marketing, analytics, processing, etc.)
- Automatic expiry and withdrawal
- GDPR Article 7(3) compliance
- Legitimate basis tracking
- Biometric & cookie-specific consent
- Geographic consent rules
- CMS integration
- Activity audit logging
- Withdrawal capability

**Related Features**:
→ [Privacy Notices](#10-privacy-notice-management) - Consent disclosures
→ [Cookie Management](#cookie-management) - Cookie consent
→ [DSAR](#5-dsar-data-subject-access-request-system) - Consent data exports
→ [Legitimate Interest Assessments](#legitimate-interest-assessments) - Legal basis

---

### 8. DPA (Data Processing Agreement) Management

**Primary Files**:

- `server/services/dpaExpiryMonitorService.ts` - Expiry tracking
- `server/services/dpaExpiryScheduler.ts` - Automated alerts

**Database Tables**:

- `dpaEngagements` - DPA engagement lifecycle
- `dataProcessingAgreements` - Core DPA records
- `moduleDataProcessingAgreements` - Module-specific DPAs
- `transferImpactAssessments` - Data transfer assessments

**API Endpoints**:

- `GET /api/dpa/agreements` - List all DPAs
- `POST /api/dpa/agreements` - Create DPA
- `GET /api/dpa/agreements/:id` - DPA details
- `PUT /api/dpa/agreements/:id/status` - Update status
- `GET /api/dpa/expiring` - Expiring DPAs

**Key Features**:

- Lifecycle management (draft, sent, signed, expired, terminated)
- Multi-tier expiry alerts (90/30/7 days)
- Auto-suspension of vendors with expired DPAs
- GDPR Article 28 compliance
- Engagement tracking
- Transfer impact assessments
- Vendor suspension workflows

**Related Features**:
→ [Vendor Management](#12-vendor-management-system) - Vendor DPA tracking
→ [Risk Register](#9-privacy-risk-assessment--risk-register) - DPA risks
→ [Subprocessor Registry](#15-subprocessor-registry) - Sub-processor DPAs
→ [Compliance Calendar](#4-compliance-calendar--deadlines) - DPA deadlines

---

### 9. Privacy Risk Assessment & Risk Register

**Primary Files**:

- `server/risk-register-routes.ts` - Risk API routes

**Database Tables**:

- `privacyRiskRegister` - Centralized risk tracking
- `privacyImpactAssessments` - PIA documentation
- `dataProtectionImpactAssessments` - DPIA records
- `legitimateInterestAssessments` - Legal basis assessments
- `blockchainRiskEvents` - Blockchain-specific risks
- `aiRiskAssessments` - AI system risk evaluation

**API Endpoints**:

- `GET /api/risk-register` - View all risks
- `POST /api/risk-register/risks` - Create risk
- `GET /api/risk-register/risks/:id` - Risk details
- `PUT /api/risk-register/risks/:id/mitigate` - Update mitigation
- `GET /api/risk-register/dashboard` - Risk dashboard

**Key Features**:

- Risk identification & tracking
- Inherent & residual risk scoring (1-5 likelihood × 1-5 impact)
- Risk categorization (breach, compliance, operational, reputational)
- Risk status workflow
- Ownership & accountability
- Mitigation tracking
- GDPR Article 35 DPIA automation
- Multi-framework assessment

**Related Features**:
→ [Compliance Controls](#2-compliance-controls--framework-management) - Control effectiveness
→ [Breach Management](#6-breach-management-system) - Breach risks
→ [Vendor Management](#12-vendor-management-system) - Vendor risks
→ [AI Risk Assessment](#ai-risk-assessment) - AI-specific risks

---

### 10. Privacy Notice Management

**Primary Files**:

- `server/privacy-notice-routes.ts` - Privacy notice API
- `server/seeds/privacyNoticesSeed.ts` - Seed data

**Database Tables**:

- `privacyNotices` - Notice documents
- `privacyPortalConfig` - Portal configuration
- `geoConsentRules` - Geographic rules

**API Endpoints**:

- `GET /api/privacy-notices` - List all notices
- `GET /api/privacy-notices/:id` - Notice details
- `POST /api/privacy-notices` - Create notice
- `PUT /api/privacy-notices/:id/publish` - Publish notice
- `GET /api/privacy-notices/public/:id` - Public notice view

**Key Features**:

- Multi-format notices (policy, cookie, terms, data processing)
- Version management
- Status tracking (published, draft, outdated, review_needed)
- Multi-language support
- Regulatory compliance per jurisdiction
- View count monitoring
- Automatic review scheduling
- GPC signal handling

**Related Features**:
→ [Consent Management](#7-consent-management-system) - Consent linked to notices
→ [Policy Management](#11-policy-management-system) - Policy templates
→ [Document Versions](#13-document-version-management) - Version control
→ [Cookie Management](#cookie-management) - Cookie notices

---

### 11. Policy Management System

**Primary Files**:

- `server/routes/templateLibrary.ts` - Template library routes
- `server/templateLibrary/policyTemplates.ts` - 5000+ templates
- `server/seeds/policyDocumentsSeed.ts` - Seed data

**Database Tables**:

- `policyTemplates` - 5000+ policy templates
- `policyVersionHistory` - Version control
- `policyDrafts` - Draft management
- `policyDraftApprovals` - Approval workflow
- `policyWorkspace` - Workspace configuration
- `customerPolicyDeployments` - Deployment tracking
- `policies` - Organization-specific policies
- `documentVersions` - Document versions

**API Endpoints**:

- `GET /api/policy/templates` - Browse templates
- `GET /api/policy/templates/:id` - Template details
- `POST /api/policy/deploy` - Deploy policy
- `GET /api/policy/workspace` - Workspace view
- `POST /api/policy/drafts` - Create draft
- `POST /api/policy/drafts/:id/approve` - Approve draft

**Key Features**:

- 5000+ templates across frameworks (GDPR, HIPAA, SOC2, ISO27001)
- Multi-jurisdiction coverage
- Complexity levels (basic, intermediate, advanced)
- Category & subcategory organization
- Search & filter
- Approval workflows
- Version history & rollback
- Customer deployment tracking
- Export capabilities

**Template Categories**:

- Privacy policies
- Data processing notices
- Cookie policies
- Terms of service
- Incident response plans
- Employee training materials
- Vendor management policies
- Data retention schedules

**Related Features**:
→ [Privacy Notices](#10-privacy-notice-management) - Privacy notice templates
→ [Document Versions](#13-document-version-management) - Version control
→ [Digital Signatures](#14-digital-signature--esignature-system) - Policy signing
→ [Training](#16-training--compliance-training) - Policy training

---

## Risk & Security Features

### 11. RCSA (Risk and Control Self-Assessment)

**Primary Files**:

- `server/rcsa-routes.ts` - RCSA API routes
- `server/rcsa-templates/` - Framework-specific RCSAs

**Database Tables**:

- `organizationRcsaControls` - Org-specific controls
- `organizationRcsaControlVersions` - Version history
- `rcsaExports` - Export records

**API Endpoints**:

- `GET /api/rcsa/frameworks` - Available frameworks
- `GET /api/rcsa/:framework/controls` - Framework controls
- `POST /api/rcsa/controls/:id/assess` - Assess control
- `GET /api/rcsa/export` - Export RCSA
- `PUT /api/rcsa/controls/:id` - Update control statement

**Key Features**:

- Multi-framework support:
  - GDPR Privacy RCSA
  - ISO 27001 RCSA
  - SOC2 RCSA
  - HIPAA RCSA
  - NIST CSF RCSA
  - DAO Governance RCSA
  - Financial RCSA
  - VASP/Travel Rule RCSA
  - Stablecoin RCSA
- Control statement documentation (Who/What/When/How)
- Risk scoring (inherent & residual)
- Control effectiveness assessment
- Test procedure tracking
- Implementation status
- Evidence attachment
- Version history
- Export to Word/PDF

**Related Features**:
→ [Control Mapping](#1-control-mapping--validation-system) - Map to frameworks
→ [Evidence Management](#8-evidence-management-system) - Attach evidence
→ [Risk Register](#9-privacy-risk-assessment--risk-register) - Risk assessment
→ [Compliance Controls](#2-compliance-controls--framework-management) - Control library

---

### 12. Vendor Management System

**Database Tables**:

- `vendorRegistry` - Vendor master data
- `vendors` - Vendor profiles
- `vendorManagement` - Management details
- `vendorAssessments` - Assessment records
- `vendorQuestionnaires` - Security questionnaires
- `thirdPartyVendors` - Third-party tracking
- `moduleVendors` - Module-specific vendors
- `moduleVendorAssessments` - Module assessments

**API Endpoints**:

- `GET /api/vendor/registry` - List all vendors
- `POST /api/vendor/registry` - Add vendor
- `GET /api/vendor/registry/:id` - Vendor details
- `POST /api/vendor/registry/:id/assess` - Conduct assessment
- `PUT /api/vendor/registry/:id/status` - Update status

**Key Features**:

- Vendor risk assessment (low/medium/high/critical)
- Status tracking (pending_review/approved/conditional/suspended/terminated)
- DPA lifecycle management
- Security questionnaire responses
- Risk profiling
- Compliance monitoring
- Suspension workflows
- Third-party risk management

**Related Features**:
→ [DPA Management](#8-dpa-data-processing-agreement-management) - DPA tracking
→ [Risk Register](#9-privacy-risk-assessment--risk-register) - Vendor risks
→ [Compliance Controls](#2-compliance-controls--framework-management) - Vendor controls
→ [Subprocessor Registry](#15-subprocessor-registry) - Sub-processor tracking

---

### 13. Document Version Management

**Primary Files**:

- `server/document-version-routes.ts` - Version control API

**Database Tables**:

- `documentVersions` - Version control
- `documentChangeLog` - Change tracking
- `documentAcceptances` - Acknowledgment tracking
- `templateDocuments` - Template storage

**API Endpoints**:

- `GET /api/documents/:id/versions` - Version history
- `POST /api/documents/:id/versions` - Create version
- `GET /api/documents/:id/versions/:version` - Specific version
- `POST /api/documents/:id/accept` - Accept document

**Related Features**:
→ [Policy Management](#11-policy-management-system) - Policy versions
→ [Privacy Notices](#10-privacy-notice-management) - Notice versions
→ [Digital Signatures](#14-digital-signature--esignature-system) - Sign versions

---

### 14. Digital Signature & Esignature System

**Primary Files**:

- `server/signatureRoutes.ts` - Signature API
- `server/esignatureService.ts` - E-signature service

**Database Tables**:

- `digitalSignatures` - Signature records
- `esignRequests` - Request tracking
- `esignSignatories` - Signatory management
- `esignAuditLog` - Signature audit trail
- `signatureAuditLog` - Additional audit

**API Endpoints**:

- `POST /api/esign/requests` - Create signature request
- `GET /api/esign/requests/:id` - Request status
- `POST /api/esign/requests/:id/sign` - Sign document
- `GET /api/esign/audit/:id` - Audit trail

**Related Features**:
→ [Document Versions](#13-document-version-management) - Sign specific versions
→ [Policy Management](#11-policy-management-system) - Policy acknowledgments
→ [DPA Management](#8-dpa-data-processing-agreement-management) - DPA signing

---

### 15. Subprocessor Registry

**Primary Files**:

- `server/subprocessor-routes.ts` - Registry API
- `server/subprocessor-registry.ts` - Registry data

**API Endpoints**:

- `GET /api/subprocessors` - List sub-processors
- `GET /api/subprocessors/:category` - Filter by category
- `GET /api/subprocessors/changes` - Change history

**Key Features**:

- GDPR sub-processor transparency
- Category-based filtering
- Data processing disclosure
- Safeguards documentation
- Certification tracking
- Change history
- Public API endpoints

**Related Features**:
→ [Vendor Management](#12-vendor-management-system) - Vendor tracking
→ [DPA Management](#8-dpa-data-processing-agreement-management) - Sub-processor DPAs

---

## Vendor & Third-Party Management

_See [Vendor Management System](#12-vendor-management-system) and [DPA Management](#8-dpa-data-processing-agreement-management)_

---

## Training & Documentation

### 16. Training & Compliance Training

**Primary Files**:

- `server/seeds/trainingCenterSeed.ts` - Training seed data
- `server/templateLibrary/assessmentTemplates.ts` - Assessment templates

**Database Tables**:

- `trainingModules` - Training content
- `trainingProgress` - Progress tracking
- `trainingAssignments` - User assignments
- `trainingQuestions` - Quiz questions
- `trainingQuizAttempts` - Quiz attempts
- `trainingDatasets` - Training datasets
- `auditorTrainingModules` - Auditor training

**API Endpoints**:

- `GET /api/training/modules` - List modules
- `GET /api/training/modules/:id` - Module details
- `POST /api/training/modules/:id/start` - Start module
- `POST /api/training/modules/:id/complete` - Complete module
- `POST /api/training/quiz/:id/submit` - Submit quiz

**Key Features**:

- Multi-module courses
- Progress tracking
- Quiz & assessment integration
- Assignment management
- Performance metrics
- Auditor-specific training
- Dataset-based training

**Related Features**:
→ [Policy Management](#11-policy-management-system) - Policy training
→ [Evidence Management](#8-evidence-management-system) - Training evidence
→ [Maturity Assessment](#maturity-assessment) - Training impact

---

## Blockchain & Crypto Compliance

### Blockchain Integration Features

**Database Tables**:

- `blockchainIntegrations` - Blockchain connections
- `chainConnectors` - Chain-specific connectors
- `travelRuleTransfers` - Travel Rule compliance
- `chainEvidence` - Blockchain evidence
- `blockchainRiskEvents` - Blockchain risks

**Key Frameworks**:

- **MiCA** (Markets in Crypto-Assets Regulation)
- **DORA** (Digital Operational Resilience Act)
- **VASP** (Virtual Asset Service Provider Guidelines)
- **Travel Rule** - Transaction monitoring & compliance

**Related Features**:
→ [Control Mapping](#1-control-mapping--validation-system) - Blockchain framework mapping
→ [RCSA](#11-rcsa-risk-and-control-self-assessment) - DAO governance RCSA
→ [Risk Register](#9-privacy-risk-assessment--risk-register) - Blockchain risks
→ [AWS Kinesis](#data-streaming-1-service) - Real-time transaction streaming

---

## Feature Interconnections

### Core Compliance Workflow

```
Control Mapping → Compliance Controls → Evidence Collection → Audit Readiness
        ↓                  ↓                    ↓                   ↓
Framework Version    Control Assessment    Evidence Management   Audit Package
        ↓                  ↓                    ↓                   ↓
Expert Review       Risk Assessment       Evidence Links         Auditor Export
```

### Privacy Workflow

```
Data Discovery → DSAR Processing → Consent Management → Privacy Notices
      ↓               ↓                  ↓                   ↓
Data Inventory  Redaction System   Consent Records    Notice Publishing
      ↓               ↓                  ↓                   ↓
AWS Macie        AWS Comprehend    Expiry Monitoring   Version Control
```

### Risk Management Workflow

```
Risk Register → Vendor Assessment → DPA Management → Breach Management
      ↓               ↓                  ↓                  ↓
Risk Scoring    Security Questionnaire  DPA Expiry    72-Hour SLA
      ↓               ↓                  ↓                  ↓
Mitigation      Vendor Suspension    Auto-Alerts    Authority Notification
```

### Evidence & Audit Workflow

```
Evidence Collection → Evidence Links → Control Evidence → Audit Readiness
        ↓                  ↓                ↓                   ↓
AWS S3 Storage      Control Mappings   Assessment Status   Audit Package
        ↓                  ↓                ↓                   ↓
Automated Evidence  Framework Alignment  Expert Review     Auditor Export
```

---

## Quick Reference: Feature to API Route Mapping

| Feature           | Primary Route Prefix     | Auth Required         |
| ----------------- | ------------------------ | --------------------- |
| Control Mapping   | `/api/controls/*`        | Yes                   |
| DSAR              | `/api/dsar/*`            | Mixed (public + auth) |
| Breach Management | `/api/breach/*`          | Yes                   |
| Consent           | `/api/consent/*`         | Yes                   |
| DPA               | `/api/dpa/*`             | Yes                   |
| Policy Templates  | `/api/policy/*`          | Yes                   |
| Vendor Management | `/api/vendor/*`          | Yes                   |
| Evidence          | `/api/evidence/*`        | Yes                   |
| Training          | `/api/training/*`        | Yes                   |
| Risk Register     | `/api/risk-register/*`   | Yes                   |
| Audit Readiness   | `/api/audit-readiness/*` | Yes                   |
| RCSA              | `/api/rcsa/*`            | Yes                   |
| Privacy Notices   | `/api/privacy-notices/*` | Mixed                 |
| Subprocessors     | `/api/subprocessors/*`   | No (public)           |
| Data Discovery    | `/api/data-discovery/*`  | Yes                   |

---

## Cost Estimates by Feature

**AWS Service Costs** (per month):

- Startup: $100/month
- Growth: $250/month
- Scale: $450/month
- Enterprise: $750+/month

_Note: Covered by AWS Startups credits ($1K-$1M depending on tier)_

---

## Documentation Quick Links

- [Control Mapping Validation](CONTROL_MAPPING_VALIDATION.md) - Complete validation system guide
- [Deep Linking Guide](DEEP_LINKING_GUIDE.md) - Feature interconnections
- [API Routes](server/routes.ts) - All API endpoints
- [AWS Services Index](server/aws/index.ts) - AWS service registry
- [Database Schema](shared/schema.ts) - Complete schema reference

---

**Last Updated**: 2026-01-24
**Maintained By**: Halogate Engineering Team
