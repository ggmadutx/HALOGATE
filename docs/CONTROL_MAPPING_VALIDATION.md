# Control Mapping Validation System

## Overview

The Control Mapping Validation System is an enterprise-grade solution that addresses accuracy concerns about AI-generated control mappings. It combines AI-powered mapping at scale with expert human oversight to deliver both **speed** and **accuracy**.

### Key Value Proposition

**Traditional Consultants:**

- Manually map controls to 5-10 frameworks
- Expensive hourly rates
- No transparency into reasoning
- Cannot scale beyond a few frameworks

**Halogate with Validation System:**

- AI-assisted mapping to 55+ compliance frameworks
- Expert validation for critical decisions
- Full transparency with confidence scores and reasoning
- Scales while maintaining rigor
- Complete audit trail for compliance

## Architecture

### Multi-Stage Validation Pipeline

```
CSV Import → AI Mapping → Confidence Scoring → Decision Point
                                                      ↓
                                    ≥85% Confidence: Auto-Approve ✅
                                    <85% Confidence: Expert Review 👨‍💼
                                                      ↓
                                    Expert Validates → Audit Trail 📋
```

### Components

1. **AI Mapping Engine** (controlImportService.ts)
   - Maps legacy controls to 55+ frameworks using Bedrock Claude 3.5 Sonnet
   - Generates confidence scores (0-100%)
   - Identifies industry focus (blockchain, healthcare, finance, etc.)
   - Provides gap analysis for low-confidence mappings

2. **Validation Service** (controlValidationService.ts)
   - Routes high-confidence mappings to auto-approval
   - Routes low-confidence mappings to expert review
   - Detects framework version staleness
   - Alerts on license expirations
   - Provides validation statistics

3. **Expert Review Service** (expertReviewService.ts)
   - Manages expert review workflow
   - Verifies reviewer credentials (CISSP, CISA, CISM, etc.)
   - Supports multi-reviewer consensus
   - Applies expert corrections to mappings
   - Tracks reviewer performance

4. **Framework Version Service** (frameworkVersionService.ts)
   - Tracks official framework versions and release dates
   - Monitors license status and expiration
   - Detects version staleness (365+ days)
   - Provides critical alerts dashboard
   - Pre-configured with 18 major frameworks

## Database Schema

### Tables

1. **framework_versions** - Framework version tracking
   - Version history with release dates
   - License status (licensed, unlicensed, public_domain)
   - Control counts and official source links

2. **control_mappings** - AI-generated mappings
   - Source control details
   - Target framework and control ID
   - Confidence score (0-100%)
   - Coverage level (full, partial, related)
   - AI reasoning and gap analysis

3. **expert_credentials** - Reviewer qualifications
   - Credential type (CISSP, CISA, CISM, etc.)
   - Issuing organization
   - Issue and expiry dates
   - Expertise areas
   - Verification status

4. **control_mapping_reviews** - Expert reviews
   - Review decision (approved, rejected, needs_revision, escalated)
   - Review notes and confidence assessment
   - Suggested corrections
   - Consensus tracking

5. **control_mapping_audit_log** - Full audit trail
   - All actions (created, reviewed, approved, rejected, etc.)
   - Performer (user or system)
   - Change details
   - Timestamps

6. **mapping_validation_config** - Configuration
   - Auto-approval thresholds
   - Multi-reviewer requirements
   - Critical framework lists
   - Expert certification requirements

## API Endpoints

### Control Mapping Validation

```bash
# Get mappings pending expert review
GET /api/controls/mappings/pending?limit=50&offset=0

# Get mapping with full audit trail
GET /api/controls/mappings/:mappingId

# Get validation statistics for organization
GET /api/controls/mappings/statistics

# Get validation configuration
GET /api/controls/validation-config

# Update validation configuration (admin only)
PUT /api/controls/validation-config
```

### Expert Review Workflow

```bash
# Submit expert review
POST /api/controls/mappings/:mappingId/review
{
  "decision": "approved",
  "reviewNotes": "Mapping is accurate based on SOC 2 2024 requirements",
  "confidenceAssessment": 95,
  "reviewDurationSeconds": 180
}

# Get review queue for current expert
GET /api/controls/reviews/my-queue?limit=50

# Get reviewer statistics
GET /api/controls/reviews/statistics

# Get expert profile with credentials
GET /api/experts/profile

# Add expert credential
POST /api/experts/credentials
{
  "credentialType": "CISSP",
  "credentialNumber": "12345",
  "issuingOrganization": "(ISC)²",
  "issueDate": "2020-01-01",
  "expiryDate": "2026-01-01",
  "expertiseAreas": ["SOC2", "ISO27001", "NIST-CSF"],
  "yearsOfExperience": 10
}

# Get all expert reviewers (admin only)
GET /api/experts/all
```

### Framework Version Management

```bash
# Get all frameworks with alerts
GET /api/frameworks/versions

# Get specific framework summary
GET /api/frameworks/ISO27001

# Get version history for framework
GET /api/frameworks/ISO27001/versions

# Get critical alerts across all frameworks
GET /api/frameworks/alerts/critical

# Seed framework versions (admin only)
POST /api/frameworks/seed

# Update license status (admin only)
PUT /api/frameworks/ISO27001/license
{
  "version": "2022",
  "licenseStatus": "licensed",
  "licenseExpiryDate": "2027-12-31"
}
```

## Setup Guide

### 1. Initialize the System

Run the initialization script to seed frameworks and configure defaults:

```bash
npx tsx server/scripts/initializeValidationSystem.ts
```

This will:

- Seed 18 major framework versions (ISO 27001, SOC 2, NIST CSF, etc.)
- Create default validation configuration (85% auto-approval threshold)
- Display system status and next steps

### 2. Add Expert Credentials

Have your compliance team add their certifications:

```bash
curl -X POST https://your-domain.com/api/experts/credentials \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "credentialType": "CISSP",
    "issuingOrganization": "(ISC)²",
    "issueDate": "2020-01-01",
    "expiryDate": "2026-01-01",
    "expertiseAreas": ["SOC2", "ISO27001", "GDPR"]
  }'
```

**Supported Certifications:**

- CISSP - Certified Information Systems Security Professional
- CISA - Certified Information Systems Auditor
- CISM - Certified Information Security Manager
- CRISC - Certified in Risk and Information Systems Control
- CGEIT - Certified in the Governance of Enterprise IT
- ISO27001_LA - ISO 27001 Lead Auditor
- ISO27001_LI - ISO 27001 Lead Implementer

### 3. Configure Organization Thresholds (Optional)

Customize validation rules for your organization:

```bash
curl -X PUT https://your-domain.com/api/controls/validation-config \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "autoApprovalConfidenceThreshold": 90,
    "requireMultipleReviewers": true,
    "minimumReviewersRequired": 2,
    "criticalFrameworks": ["SOC2", "ISO27001", "HIPAA"]
  }'
```

### 4. Import Controls

Upload a CSV file with your legacy controls:

```bash
curl -X POST https://your-domain.com/api/controls/import/csv \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@controls.csv"
```

**CSV Format:**

```csv
control_name,control_description,control_objective
"Access Control Policy","Define and enforce access control requirements","Ensure only authorized users can access data"
"Encryption at Rest","Encrypt all sensitive data in storage","Protect data from unauthorized access"
```

**Response:**

```json
{
  "success": true,
  "summary": {
    "totalRows": 10,
    "successfulMappings": 8,
    "needsReview": 2,
    "unmapped": 0
  },
  "validationSummary": {
    "totalMappings": 45,
    "autoApproved": 38,
    "pendingReview": 7,
    "autoApprovalRate": 84
  }
}
```

### 5. Review Pending Mappings

Experts can review mappings assigned to them:

```bash
# Get review queue
curl https://your-domain.com/api/controls/reviews/my-queue \
  -H "Authorization: Bearer YOUR_TOKEN"

# Submit review
curl -X POST https://your-domain.com/api/controls/mappings/:mappingId/review \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "decision": "approved",
    "reviewNotes": "Mapping is accurate",
    "confidenceAssessment": 95
  }'
```

## Configuration Options

### Auto-Approval Thresholds

- **autoApprovalConfidenceThreshold** (default: 85%)
  - Mappings with confidence ≥ this value are auto-approved
  - Lower = more expert reviews required
  - Higher = fewer reviews but higher risk

### Multi-Reviewer Requirements

- **requireMultipleReviewers** (default: false)
  - Require multiple experts to review each mapping

- **minimumReviewersRequired** (default: 1)
  - Number of reviewers needed before approval

- **requireConsensus** (default: false)
  - All reviewers must agree on the decision

### Critical Frameworks

- **criticalFrameworks** (default: ["SOC2", "ISO27001", "HIPAA", ...])
  - Frameworks that always require expert review
  - Regardless of confidence score

- **criticalControlsRequireExpertReview** (default: true)
  - Force review for critical frameworks

### Framework Version Management

- **requireCurrentVersionsOnly** (default: false)
  - Reject mappings to outdated framework versions

- **warnOnStalenessThresholdDays** (default: 365)
  - Warn if framework version is older than X days

### Expert Requirements

- **requireCertifiedExperts** (default: false)
  - Only allow certified experts to review

- **acceptedCertifications** (default: ["CISSP", "CISA", ...])
  - List of accepted certifications

## Monitoring and Reporting

### Validation Statistics

Get organization-wide validation metrics:

```bash
GET /api/controls/mappings/statistics
```

**Response:**

```json
{
  "byStatus": [
    { "status": "approved", "count": 150, "avgConfidence": 92 },
    { "status": "pending_review", "count": 25, "avgConfidence": 72 },
    { "status": "rejected", "count": 5, "avgConfidence": 45 }
  ],
  "byFramework": [
    { "framework": "SOC2", "count": 45, "avgConfidence": 88, "pendingReview": 5 },
    { "framework": "ISO27001", "count": 38, "avgConfidence": 85, "pendingReview": 8 }
  ],
  "confidenceDistribution": [
    { "range": "90-100", "count": 95 },
    { "range": "80-89", "count": 55 },
    { "range": "70-79", "count": 20 },
    { "range": "60-69", "count": 10 }
  ]
}
```

### Reviewer Performance

Track expert reviewer metrics:

```bash
GET /api/controls/reviews/statistics
```

**Response:**

```json
{
  "byDecision": [
    { "decision": "approved", "count": 85, "avgConfidenceAssessment": 93 },
    { "decision": "needs_revision", "count": 10, "avgConfidenceAssessment": 65 }
  ],
  "byFramework": [
    { "framework": "SOC2", "count": 45 },
    { "framework": "ISO27001", "count": 30 }
  ],
  "recentReviews": [...]
}
```

### Critical Alerts

Monitor license expirations and version staleness:

```bash
GET /api/frameworks/alerts/critical
```

**Response:**

```json
[
  {
    "frameworkCode": "ISO27001",
    "frameworkName": "ISO/IEC 27001",
    "currentVersion": "2022",
    "alertType": "unlicensed_required",
    "severity": "critical",
    "message": "ISO/IEC 27001 requires a paid license for official control text",
    "recommendedAction": "Purchase official framework documentation license"
  },
  {
    "frameworkCode": "HITRUST",
    "frameworkName": "HITRUST CSF",
    "alertType": "license_expiring",
    "severity": "warning",
    "message": "License for HITRUST CSF expires in 45 days",
    "recommendedAction": "Renew framework license before expiration"
  }
]
```

## Audit Trail

Every mapping has a complete audit trail showing:

- Initial AI confidence score and reasoning
- Expert reviews and decisions
- Corrections applied
- Status changes
- Timestamps and performers

**Example Audit Log:**

```json
{
  "mapping": {
    "id": "map_123",
    "sourceControlName": "Access Control Policy",
    "targetFramework": "SOC2",
    "targetControlId": "CC6.1",
    "confidenceScore": 88,
    "status": "approved"
  },
  "auditTrail": [
    {
      "action": "created",
      "performedBy": "system",
      "timestamp": "2026-01-24T10:00:00Z",
      "details": { "confidenceScore": 88 }
    },
    {
      "action": "auto_approved",
      "performedBy": "system",
      "timestamp": "2026-01-24T10:00:01Z",
      "reason": "High confidence score (88%) meets auto-approval threshold (85%)"
    }
  ]
}
```

## Best Practices

### For Administrators

1. **Start Conservative**: Begin with higher thresholds (90%+) and adjust based on results
2. **Monitor Regularly**: Review validation statistics weekly
3. **Update Licenses**: Keep framework licenses current and renew before expiration
4. **Verify Credentials**: Ensure expert credentials are verified and up-to-date

### For Experts

1. **Document Reasoning**: Provide detailed review notes explaining decisions
2. **Suggest Corrections**: Use correction fields to improve mappings
3. **Consistent Standards**: Apply consistent criteria across reviews
4. **Track Time**: Record review duration for performance metrics

### For Organizations

1. **Critical Frameworks**: Always require expert review for regulated frameworks
2. **Version Currency**: Enable staleness warnings and update mappings regularly
3. **Multi-Reviewer**: Use consensus for high-stakes certifications
4. **Audit Trail**: Maintain complete audit logs for compliance audits

## Troubleshooting

### Low Auto-Approval Rate

**Symptom**: Most mappings require expert review

**Solutions:**

- Review AI-generated confidence scores
- Check if critical framework list is too broad
- Consider lowering threshold for non-critical frameworks
- Improve control descriptions in CSV imports

### License Expiration Alerts

**Symptom**: Critical alerts for framework licenses

**Solutions:**

- Purchase/renew official framework documentation
- Update license status via API
- Document license expiration in risk register

### Reviewer Queue Backlog

**Symptom**: Many mappings pending review

**Solutions:**

- Add more certified experts
- Increase auto-approval threshold for low-risk frameworks
- Remove less critical frameworks from "always review" list
- Enable multi-reviewer only for critical decisions

## Security Considerations

1. **Access Control**: Only compliance officers and admins can review mappings
2. **Credential Verification**: Expert credentials should be verified before activation
3. **Audit Logging**: All actions are logged with user IDs and timestamps
4. **Data Isolation**: Mappings are isolated by organization profile ID
5. **API Authentication**: All endpoints require valid authentication tokens

## Compliance Alignment

This validation system aligns with:

- **SOC 2 CC7.2**: System monitoring and control activities
- **ISO 27001 A.12.4**: Logging and monitoring
- **NIST CSF PR.IP-3**: Configuration change control processes
- **GDPR Article 32**: Technical and organizational measures
- **HIPAA § 164.308(a)(8)**: Evaluation procedures

## Support and Feedback

For questions, issues, or feedback:

- Technical Support: [Your support channel]
- Feature Requests: [Your GitHub/feedback system]
- Documentation: [Your docs site]

---

**Version**: 1.0.0
**Last Updated**: 2026-01-24
**Maintained By**: Halogate Engineering Team
