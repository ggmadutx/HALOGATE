# MiCA Readiness Hub — Design Specification

**Date:** 2026-03-25
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Status:** Approved for implementation

---

## 1. Strategic Context

MiCA (Markets in Crypto-Assets Regulation EU 2023/1114) became fully applicable on December 30, 2024. Every crypto-asset service provider (CASP), asset-referenced token (ART) issuer, and e-money token (EMT) issuer operating in or into the EU requires authorization. The enforcement clock is running.

Halogate already has deep MiCA infrastructure: NCA Passport Tracker, White Paper Generator, CASP Licensing workflow, Travel Rule Gateway, ICT/DORA incident management, stablecoin reserves monitoring, executive liability tracking, and structured readiness paths. The gap is not capability — it is narrative cohesion and a clear entry point for new users.

**Strategic thesis:** MiCA readiness is the key that opens the Halogate. The public-facing MiCA experience should be the primary conversion mechanism for the platform, funnelling a self-qualifying, already-informed audience from "curious" to "signed up and working" through three connected pieces:

1. **Public MiCA Readiness Landing Page** (`/mica-readiness`) — conversion-oriented marketing page
2. **Free MiCA Assessment Wizard** (`/mica-assessment`) — 8-question interactive scorecard, no auth required
3. **Smart Onboarding Bridge** — assessment answers pre-populate the in-app MiCA Mission Control

Additionally: 4. **Homepage hero update** — add a MiCA-specific CTA alongside the existing hero

---

## 2. Scope

### In scope

- New public page: `/mica-readiness` (landing page)
- New public page: `/mica-assessment` (assessment wizard + results)
- Downloadable PDF scorecard from assessment results
- LocalStorage persistence of assessment answers for the onboarding bridge
- Homepage hero secondary CTA linking to `/mica-readiness`
- Nav link addition: "MiCA Readiness" in the public navigation

### Out of scope

- Changes to authenticated MiCA/DORA Hub (MicaDoraHub.tsx) — this is Phase 2
- Backend persistence of assessment results (client-side only in Phase 1)
- AI-generated gap analysis (Phase 2)
- The actual signup/onboarding flow wiring (Phase 2)

---

## 3. Piece 1 — MiCA Readiness Landing Page (`/mica-readiness`)

### Purpose

A purpose-built conversion page for compliance officers, legal counsel, and crypto company founders/CTOs who are MiCA-aware and actively looking for solutions. The page speaks peer-to-peer — no explanations of what MiCA is.

### Page Sections (top to bottom)

#### 3.1 Hero

- **Headline:** "MiCA is in force. Where does your business stand?"
- **Sub-headline:** "Find out in 8 minutes — free MiCA readiness assessment with gap analysis and a branded scorecard you can share with your board."
- **Primary CTA button:** "Take the Free Assessment →" → links to `/mica-assessment`
- **Secondary link:** "See what Halogate covers ↓" → smooth scroll to Section 3.4
- **Visual treatment:** Dark, authoritative. EU flag motif or regulatory document aesthetic. No stock photos of people shaking hands.

#### 3.2 Authority Strip (full-width bar below hero)

Compact credential row:

- Covers all 9 Titles of Regulation (EU) 2023/1114
- Entity types: CASP · ART Issuer · EMT Issuer
- 27 EU member state NCA jurisdictions
- Fully applicable: December 30, 2024

#### 3.3 What the Assessment Measures

Five cards, one per assessment category:

1. **Governance & Organisational Setup** — Management body, conflicts of interest, remuneration policy (MiCA Title III/V/VI)
2. **White Paper Obligations** — Drafting, NCA notification, liability, ongoing updates (MiCA Title II)
3. **ICT & DORA Resilience** — ICT risk framework, incident classification, 24h NCA notification, resilience testing
4. **AML/CFT & Travel Rule** — TFR compliance, VASP due diligence, transaction monitoring
5. **Prudential Requirements** — Capital adequacy, PI insurance, custody & safeguarding, reserves (ART/EMT issuers)

Each card shows: category name, 2-3 representative MiCA articles, a short description.

#### 3.4 The MiCA Lifecycle Halogate Owns

A horizontal three-phase timeline:

| Pre-Authorization         | Authorization                  | Ongoing Compliance         |
| ------------------------- | ------------------------------ | -------------------------- |
| Gap Assessment            | CASP Licensing Workflow        | NCA Passport (27 states)   |
| White Paper Generator     | Capital & PI Insurance Tracker | 24h Incident Notification  |
| Governance Framework      | Custody Arrangements           | Travel Rule Gateway        |
| NCA Application Prep      | Safeguarding Proof             | Reserve Monitoring         |
| Executive Liability Setup |                                | Annual White Paper Updates |

Each phase item links to its corresponding in-app feature (visible after signup).

#### 3.5 What You Receive from the Assessment

- Readiness score out of 100, broken down by category
- Identified gaps with severity (Critical / High / Medium)
- Prioritised action list (top 5 immediate steps)
- Branded PDF scorecard with company name, date, scores — suitable for board presentation
- "When you're ready: your results pre-configure your MiCA Mission Control inside Halogate"

#### 3.6 Closing CTA

- Headline: "Your MiCA authorisation journey starts here."
- Button: "Take the Free Assessment →"
- Subtext: "No account required. Results in 8 minutes."

---

## 4. Piece 2 — MiCA Assessment Wizard (`/mica-assessment`)

### Purpose

An 8-question interactive assessment that collects enough information to produce a meaningful, personalised readiness score. No authentication required. Results shown immediately on completion.

### Assessment Flow

**Step 0 — Intro screen**

- Title: "MiCA Readiness Assessment"
- What it covers, how long it takes (8 minutes), what they'll receive
- Company name field (used in PDF, stored in LocalStorage only)
- "Begin Assessment →"

**Steps 1–8 — Questions**

| #   | Question                                                                                                               | Type                                                     | Maps to Category |
| --- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------- |
| 1   | What best describes your entity?                                                                                       | Single choice: CASP / ART Issuer / EMT Issuer / Multiple | Governance       |
| 2   | Which EU member states do you operate in or intend to operate in?                                                      | Multi-select (27 options + "Not yet determined")         | Governance       |
| 3   | Have you prepared and published a MiCA-compliant crypto-asset white paper?                                             | Single choice: Yes / In progress / Not started           | White Paper      |
| 4   | Do you have a documented ICT risk management framework aligned to DORA?                                                | Single choice: Yes / Partial / No                        | ICT/DORA         |
| 5   | Can your organisation detect, classify, and notify the NCA of a major ICT incident within 24 hours?                    | Single choice: Yes / Partially / No                      | ICT/DORA         |
| 6   | Do you have Travel Rule (TFR) compliance processes for crypto-asset transfers?                                         | Single choice: Yes / In progress / No                    | AML/CFT          |
| 7   | Have you assessed your capital adequacy and PI insurance requirements under MiCA?                                      | Single choice: Yes / Partially / No                      | Prudential       |
| 8   | Do you have a documented governance framework including management body requirements and conflicts of interest policy? | Single choice: Yes / Partially / No                      | Governance       |

**Results Screen**

Immediately after question 8:

- **Overall score** — 0–100 (computed from answers, weighted by severity)
- **Category scores** — Five bars with scores (Governance, White Paper, ICT/DORA, AML/CFT, Prudential)
- **Readiness tier** — One of: "MiCA Ready" (80+) / "On Track" (55–79) / "Gaps Identified" (30–54) / "Action Required" (<30)
- **Top gaps** — List of 3–5 specific gaps derived from answers, each with a severity badge and a one-line description
- **Download Scorecard button** — Generates a PDF with: company name, date, overall score, category breakdown, top gaps, Halogate branding and tagline ("One key. One gate. Every market.")
- **CTA:** "Start fixing your gaps → Create your free Halogate account" — links to signup with assessment data encoded in URL params or LocalStorage so onboarding is pre-populated

### Scoring Logic

Each question maps to one or more categories. Answers score 0 (Not started/No), 0.5 (Partial/In progress), or 1.0 (Yes/Complete). Category score = weighted average of its questions × 100. Overall score = weighted average across categories (Governance 25%, White Paper 20%, ICT/DORA 25%, AML/CFT 15%, Prudential 15%).

Entity type (Question 1) modifies which questions are weighted — ART/EMT issuers get Prudential weighted higher (25%), CASPs get AML/CFT weighted higher (20%).

### LocalStorage Bridge

On completion, assessment answers and scores are saved to `localStorage['halogate_mica_assessment']`. When the user subsequently signs up, the onboarding flow reads this key and pre-configures their entity type, jurisdiction list, and surfaces their top gaps as the first action items in their MiCA Mission Control dashboard.

---

## 5. Piece 3 — Homepage Hero Update

**Change:** Add a secondary CTA to the existing homepage hero section.

Current hero has: "Get Started" / "Book Demo"

**Add:** A MiCA-specific contextual CTA below or beside the existing buttons:

> "MiCA authorisation required? [Take the free readiness assessment →]"

This targets visitors who arrive via MiCA-related search terms or referrals and immediately signals Halogate's specific expertise.

Also add "MiCA Readiness" to the public navigation bar as a distinct link, positioned after "Insights."

---

## 6. Technical Architecture

### New Files

- `client/src/pages/public/MicaReadinessLanding.tsx` — landing page
- `client/src/pages/public/MicaAssessment.tsx` — wizard + results
- `client/src/lib/micaScoring.ts` — scoring logic (pure functions, easily testable)

### Route Additions (publicRoutes.ts)

- `{ path: "/mica-readiness", component: MicaReadinessLanding, category: "public" }`
- `{ path: "/mica-assessment", component: MicaAssessment, category: "public" }`

### PDF Generation

Use `window.print()` with a print-specific CSS stylesheet scoped to the results component. No external PDF library needed. The print stylesheet hides navigation, shows only the scorecard content with Halogate branding.

### No Backend Required (Phase 1)

Assessment is entirely client-side. No API calls, no authentication, no database writes. This keeps the entry path frictionless and the build scope tight.

---

## 7. Design & Style

- Follows existing Halogate dark/authoritative visual language
- Color palette: uses existing CSS variables from index.css — dark backgrounds, gold/amber accents for scores, red for critical gaps, green for compliant items
- Typography: consistent with existing public pages
- No stock imagery — regulatory document aesthetics, geometric patterns, EU/regulatory motifs
- Mobile-responsive: assessment wizard works on mobile (one question per screen)

---

## 8. Success Criteria

- A visitor can complete the assessment and download a branded PDF in under 8 minutes with zero friction
- The landing page communicates MiCA expertise peer-to-peer (no explanatory content about what MiCA is)
- Assessment results are specific enough to be genuinely useful (not generic advice)
- Assessment answers persist in LocalStorage and are readable by the onboarding flow
- Homepage has a visible MiCA-specific CTA that increases `/mica-readiness` click-throughs

---

## 9. Phase 2 (Future — Not In This Spec)

- Backend persistence of assessment results linked to org profile
- AI-generated gap remediation plans per answer
- Smart onboarding bridge wired to actual MiCA Mission Control pre-population
- Assessment retake tracking and delta scores over time
- NCA-specific guidance per selected jurisdiction
