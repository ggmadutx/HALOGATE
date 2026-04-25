# Regulatory Monitoring & Intelligence Skill

## When to Use

Activate when building, extending, or reviewing regulatory intelligence features — RSS feeds, regulatory change tracking, impact analysis, and compliance update notifications. Use when the user needs to track regulatory changes across jurisdictions and assess their impact on the organization.

## Project Context

- **Existing implementation**: `server/routes/privacyPortalRoutes.ts` — regulatory intelligence endpoints
- **RSS feeds**: Multiple regulatory source feeds (EDPB, ICO, etc.) with circuit breaker pattern
- **Circuit breaker**: Already implemented for RSS fetch resilience
- **Caching**: Redis-based with TTL
- **Known issue**: EU Official Journal RSS returns 500 (external, not our fault)

## Regulatory Sources

### Data Protection Authorities

| Source                                | Jurisdiction | RSS/API | Content Type                    |
| ------------------------------------- | ------------ | ------- | ------------------------------- |
| European Data Protection Board (EDPB) | EU           | RSS     | Guidelines, opinions, decisions |
| UK Information Commissioner (ICO)     | UK           | RSS     | Guidance, enforcement actions   |
| CNIL (France)                         | France       | RSS     | Decisions, sanctions            |
| BfDI (Germany)                        | Germany      | RSS     | Guidance, annual reports        |
| AEPD (Spain)                          | Spain        | RSS     | Decisions, guidance             |
| Garante (Italy)                       | Italy        | RSS     | Decisions, newsletters          |
| FTC                                   | US           | RSS     | Enforcement, guidance           |
| HHS OCR                               | US           | Web     | HIPAA enforcement, guidance     |

### Financial/Crypto Regulators

| Source                               | Jurisdiction  | Content Type                                 |
| ------------------------------------ | ------------- | -------------------------------------------- |
| EBA (European Banking Authority)     | EU            | MiCA/DORA guidance, RTS/ITS                  |
| ESMA (European Securities & Markets) | EU            | MiCA guidelines, crypto supervision          |
| EIOPA                                | EU            | DORA insurance sector guidance               |
| SEC                                  | US            | Digital asset enforcement, no-action letters |
| CFTC                                 | US            | Digital commodity guidance                   |
| FinCEN                               | US            | Travel Rule, AML guidance                    |
| OCC                                  | US            | Banking/custody interpretive letters         |
| FATF                                 | International | Travel Rule, VASP guidance                   |
| BIS/Basel Committee                  | International | Crypto-asset prudential standards            |

### Standards Bodies

| Source  | Content Type                            |
| ------- | --------------------------------------- |
| ISO     | Standard updates, amendments            |
| NIST    | Framework updates, special publications |
| AICPA   | SOC 2 criteria updates                  |
| PCI SSC | PCI DSS version updates                 |

## Regulatory Change Tracking Model

```typescript
interface RegulatoryUpdate {
  id: string;

  // Source
  source: string; // e.g., "EDPB", "SEC", "ISO"
  sourceUrl: string;
  publishedAt: Date;
  fetchedAt: Date;

  // Content
  title: string;
  summary: string; // AI-generated if from RSS
  fullText?: string;
  documentType:
    | "guidance"
    | "enforcement"
    | "legislation"
    | "amendment"
    | "consultation"
    | "decision"
    | "standard_update";

  // Classification
  frameworks: string[]; // Affected frameworks: ["GDPR", "MiCA"]
  jurisdictions: string[]; // ["EU", "US", "UK"]
  severity: "informational" | "advisory" | "action_required" | "urgent";

  // Impact
  impactAssessment?: {
    affectedControls: string[];
    affectedPolicies: string[];
    requiredActions: string[];
    deadline?: Date;
    estimatedEffort: "low" | "medium" | "high";
  };

  // Status
  status: "new" | "reviewed" | "assessed" | "actioned" | "archived";
  reviewedBy?: string;
  reviewedAt?: Date;
  notes?: string;
}
```

## AI-Powered Regulatory Analysis

### Classification Pipeline

```
1. Fetch raw content (RSS, web scrape, API)
2. Extract: title, date, source, text
3. AI classification:
   - Which frameworks does this affect?
   - Which jurisdictions?
   - Severity level?
   - Document type?
4. AI impact analysis:
   - Which existing controls are affected?
   - Do any policies need updating?
   - Is there a compliance deadline?
5. Generate summary (max 3 sentences)
6. Store and notify relevant stakeholders
```

### AI Prompts for Classification

```typescript
const classificationPrompt = `Analyze this regulatory update and classify it:

Title: {title}
Source: {source}
Content: {content}

Respond with JSON:
{
  "frameworks": ["GDPR", "MiCA", etc.],
  "jurisdictions": ["EU", "US", etc.],
  "severity": "informational|advisory|action_required|urgent",
  "documentType": "guidance|enforcement|legislation|amendment|consultation|decision",
  "summary": "3-sentence summary",
  "keyChanges": ["list of specific changes"],
  "affectedAreas": ["data_protection", "incident_management", etc.],
  "deadline": "ISO date or null",
  "actionItems": ["specific actions required"]
}`;
```

## Monitoring Dashboard Features

### Real-Time Feed

- Chronological list of regulatory updates
- Filterable by: framework, jurisdiction, severity, document type, date range
- Each item shows: source badge, title, severity indicator, affected frameworks, date
- Click to expand: full summary, impact assessment, action items

### Impact Matrix

```
          GDPR  MiCA  DORA  ISO27001  SOC2  HIPAA
2026-Q1    3     5     2      1        0      2
2026-Q2    1     3     4      0        1      0

Numbers = count of regulatory changes requiring action
Color: green (0), yellow (1-2), orange (3-5), red (5+)
```

### Compliance Calendar

- Overlay regulatory deadlines on organization's compliance calendar
- Show: effective dates of new regulations, consultation response deadlines, implementation deadlines
- Color-code by jurisdiction and framework

### Alert Configuration

```typescript
interface RegulatoryAlert {
  id: string;
  orgId: string;
  name: string;
  enabled: boolean;

  // Filters
  frameworks: string[]; // Only alert for these frameworks
  jurisdictions: string[]; // Only alert for these jurisdictions
  minSeverity: string; // Minimum severity to trigger
  documentTypes: string[]; // Only these document types

  // Delivery
  channels: ("email" | "in_app" | "webhook")[];
  recipients: string[]; // User IDs or email addresses
  frequency: "immediate" | "daily_digest" | "weekly_digest";
}
```

## RSS Resilience Patterns (Already Implemented)

- Circuit breaker: opens after 3 failures, half-open after 30s, closes on success
- Fallback: seeded regulatory data when feeds are unavailable
- Graceful degradation: system continues without real-time feeds
- Logging: all fetch attempts and failures logged for monitoring

## Implementation Rules

1. Never block the application startup on RSS feed availability
2. AI classification must be reviewable — show confidence score, allow human override
3. Impact assessments are suggestions, not mandates — compliance officer decides
4. All regulatory content must be cached — external feeds are unreliable
5. Severity "urgent" triggers immediate notification regardless of digest preferences
6. Historical regulatory data must be preserved even after actioning
7. Cross-reference new updates against existing controls to identify gaps proactively
8. Support manual entry for regulatory changes not captured by automated feeds
9. Track which organizations have acknowledged/actioned each update
10. Generate quarterly regulatory landscape reports showing trends and volume
