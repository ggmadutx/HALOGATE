/**
 * Email Nurture Service
 *
 * Manages automated email sequences for lead magnet downloads using AWS SES.
 * Implements the 7-email nurture sequence over 21 days per lead magnet.
 *
 * Sequences:
 * - GDPR Checklist: 7 emails over 21 days
 * - Crypto-Shredding Guide: 7 emails over 21 days
 * - MiCA Readiness Tool: 7 emails over 21 days
 * - SOC 2 Audit Prep: 7 emails over 21 days
 */

import {
  SESv2Client,
  SendEmailCommand,
  CreateContactCommand,
  PutAccountSendingAttributesCommand,
} from "@aws-sdk/client-sesv2";
import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import { nanoid } from "nanoid";

// Initialize AWS SES v2 client
const sesClient = new SESv2Client({
  region: process.env.AWS_REGION || "us-east-1",
});

// ==================== TYPES ====================

export type LeadMagnetType = "gdpr-checklist" | "crypto-shredding" | "mica-tool" | "soc2-prep";

export interface EmailContact {
  email: string;
  firstName?: string;
  company?: string;
  leadMagnet: LeadMagnetType;
}

export interface NurtureEmail {
  sequenceNumber: number;
  dayDelay: number;
  subject: string;
  previewText: string;
  body: string;
}

// ==================== EMAIL TEMPLATES ====================

/**
 * Get the nurture sequence for a specific lead magnet
 */
export function getNurtureSequence(leadMagnet: LeadMagnetType): NurtureEmail[] {
  switch (leadMagnet) {
    case "gdpr-checklist":
      return gdprChecklistSequence;
    case "crypto-shredding":
      return cryptoShreddingSequence;
    case "mica-tool":
      return micaToolSequence;
    case "soc2-prep":
      return soc2PrepSequence;
    default:
      throw new Error(`Unknown lead magnet type: ${leadMagnet}`);
  }
}

// GDPR Checklist Nurture Sequence
const gdprChecklistSequence: NurtureEmail[] = [
  {
    sequenceNumber: 1,
    dayDelay: 0,
    subject: "Your GDPR Blockchain Checklist + Critical First Step",
    previewText: "Plus the #1 mistake that fails audits...",
    body: `Hi {first_name},

Thanks for downloading the GDPR Blockchain Checklist!

You should have received the PDF in a separate email (check spam if you don't see it).

**Here's how to use it effectively:**

1. **Block 30 minutes** to complete the assessment honestly
2. **Calculate your score** (be brutally honest—this is for you, not a regulator)
3. **Identify your red flags** (any ❌ answers are urgent priorities)

**The #1 mistake blockchain companies make:**

Thinking "We're decentralized, so GDPR doesn't apply."

❌ **Wrong.** If you have:
- A legal entity (foundation, company, DAO with governance)
- Identifiable users (email, KYC, wallet linked to identity)
- EU customers (even 1% of your user base)

...GDPR applies. Full stop.

**Quick win for today:**

Check your privacy policy. Does it explain how you handle the "right to erasure" (GDPR Article 17) on immutable blockchain data?

If not, you're at risk.

Need help? Reply to this email with your score and I'll send you a custom roadmap.

Best,
The Halogate Team

P.S. Most companies score 8-12 on their first attempt (moderate gaps). If you're in that range, you're not alone—but you do need a plan.`,
  },
  {
    sequenceNumber: 2,
    dayDelay: 2,
    subject: "The impossible equation (GDPR + blockchain)",
    previewText: "How to delete data from an immutable ledger...",
    body: `{first_name},

Yesterday you downloaded the GDPR checklist. Today, let's tackle the hardest question:

**"How do you comply with the right to erasure (Article 17) when your data lives on an immutable blockchain?"**

This is the question that fails audits.

Here's why it's hard:
- GDPR Article 17: Users can request data deletion
- Blockchain: Data is permanent and cannot be changed
- Traditional answer: "It's impossible" ❌

**The actual solution: Crypto-shredding**

Instead of deleting data, you destroy the encryption keys that make it readable. The data remains on-chain, but it's cryptographically impossible to decrypt.

This is NIST SP 800-88 certified and GDPR-compliant.

Want to see how it works? Check out our technical guide (includes code examples).

Questions? Just reply to this email.

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 3,
    dayDelay: 4,
    subject: "How {company} passed their SOC 2 audit (blockchain edition)",
    previewText: "Real case study + what made the difference...",
    body: `{first_name},

Quick case study for you:

A crypto exchange came to us 90 days before their SOC 2 audit. They had:
- User data on-chain (KYC records, transaction history)
- No data deletion mechanism
- A skeptical auditor who said "blockchain and GDPR don't mix"

**What we did:**
1. Implemented crypto-shredding for PII (Week 1-4)
2. Created audit evidence of key destruction (Week 5-8)
3. Documented the process for auditors (Week 9-12)

**Result:** Clean audit report. No exceptions.

The key? Showing auditors that crypto-shredding meets NIST standards for data destruction.

If you're facing a similar situation, we can help. Book a free 30-minute assessment call here: [Book Call]

Best,
The Halogate Team

P.S. The auditor later told them: "This is the first blockchain company that actually solved the GDPR problem." You can be next.`,
  },
  {
    sequenceNumber: 4,
    dayDelay: 7,
    subject: '"But we\'re decentralized..." (objection handling)',
    previewText: "The most common pushback (and why it's wrong)...",
    body: `{first_name},

I hear this objection at least once a week:

**"We're decentralized, so data protection laws don't apply to us."**

Here's the reality check:

✅ GDPR doesn't care about decentralization
✅ It cares about:
   - Do you process personal data? (Yes - wallets, KYC, emails)
   - Do you have EU users? (Probably yes)
   - Can you control how data is used? (Yes - you built the protocol)

If all three are true, you're a data controller. GDPR applies.

**Recent examples:**
- Uniswap: Sued for GDPR violations
- OpenSea: Implementing KYC = GDPR liability
- Coinbase: SOC 2 required crypto-shredding implementation

The regulators are coming. And they don't care about your decentralization narrative.

**What should you do?**

Get compliant before you get caught. We can help you become audit-ready in 12 weeks.

Free assessment call: [Book Here]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 5,
    dayDelay: 10,
    subject: "Free resource: GDPR compliance roadmap for blockchain",
    previewText: "12-week plan to get audit-ready...",
    body: `{first_name},

I've put together a free resource for you:

**12-Week GDPR Compliance Roadmap for Blockchain Companies**

This is the exact roadmap we use with clients, adapted for DIY implementation:

- Week 1-4: Data mapping and risk assessment
- Week 5-8: Technical implementation (crypto-shredding, access controls)
- Week 9-12: Documentation and audit prep

You can download it here: [Download Roadmap]

**Or, if you want us to do it for you:**

We offer a done-for-you implementation service:
- $50K pilot assessment (30 days)
- $300K full implementation (12 weeks)
- 100% audit pass rate (we've never had a client fail)

Book a free call to see if we're a fit: [Book Assessment]

Best,
The Halogate Team

P.S. DIY is totally doable if you have the time. But if you're short on resources or facing an urgent deadline, we can accelerate the process significantly.`,
  },
  {
    sequenceNumber: 6,
    dayDelay: 14,
    subject: "Last call: Your audit window is closing",
    previewText: "12 weeks to audit-ready. Here's what happens if you wait...",
    body: `{first_name},

Quick question: When's your next audit?

If it's in the next 6 months, you need to act now. Here's why:

**12-week implementation timeline:**
- Week 1-4: Technical setup (crypto-shredding, key management)
- Week 5-8: Operational processes (DSARs, consent management)
- Week 9-12: Audit prep (evidence collection, documentation)

**What happens if you delay:**

- **Week 13+:** Rush implementation = mistakes
- **Week 16+:** Not enough time for proper testing
- **Week 20+:** Audit failure likely

We've seen it happen. Companies wait until Week 18, panic, and scramble to get compliant. It rarely ends well.

**Don't be that company.**

Book your free assessment call today: [Book Now]

We'll give you a realistic timeline and tell you if we can meet your deadline.

Best,
The Halogate Team

P.S. If you're not ready now, that's okay. But please don't wait until it's too late. Audit failures are public record and damage your reputation permanently.`,
  },
  {
    sequenceNumber: 7,
    dayDelay: 21,
    subject: "Breaking up is hard to do (final email)",
    previewText: "This is my last email. Here's why...",
    body: `{first_name},

This is my last email in this sequence.

Over the past 3 weeks, I've shared:
- ✅ How to solve the GDPR Article 17 problem with crypto-shredding
- ✅ Real case studies of successful blockchain audits
- ✅ A free 12-week compliance roadmap
- ✅ The consequences of waiting too long

**If you haven't taken action yet, one of three things is true:**

1. **You don't have budget** - Fair enough. Bookmark our website for when you do.
2. **You're not convinced** - I get it. GDPR feels abstract until an audit fails.
3. **You're handling it internally** - Great! We're rooting for you.

**Final offer:**

If you book an assessment call in the next 7 days, I'll include a free DSAR automation playbook ($5K value) with any engagement.

Book here: [Last Chance Booking Link]

Otherwise, I'll stop emailing you. You can always reach out when you're ready.

Best of luck with your compliance journey,
The Halogate Team

P.S. You can still access all the resources I sent you. They're always available at [Resource Library Link]. No strings attached.`,
  },
];

// Crypto-Shredding Guide Sequence
const cryptoShreddingSequence: NurtureEmail[] = [
  {
    sequenceNumber: 1,
    dayDelay: 0,
    subject: "Your Crypto-Shredding Guide Received + First Implementation Step",
    previewText: "The most misunderstood GDPR solution in blockchain...",
    body: `Hi {first_name},

Thanks for downloading the Crypto-Shredding Guide!

You should have received the PDF in a separate email (check spam if needed).

**What is crypto-shredding, really?**

It's the only way to achieve GDPR "right to erasure" (Article 17) on immutable blockchain data. Instead of deleting on-chain data (impossible), you destroy the encryption keys that make it readable.

**Why it matters:**
- ✅ GDPR compliant
- ✅ NIST SP 800-88 certified
- ✅ Leaves immutable audit trail
- ✅ Cost-effective vs. data migration

**Your first step:**
Review the key destruction requirements in Section 2 of the guide. Ask yourself: "Can we prove key destruction to an auditor?"

If not, that's your first problem to solve.

Need guidance? Reply to this email and I'll point you to the right resources.

Best,
The Halogate Team

P.S. Most blockchain teams never think about key management until audit season. You're already ahead.`,
  },
  {
    sequenceNumber: 2,
    dayDelay: 2,
    subject: "Key Destruction in 5 Minutes (implementation checklist)",
    previewText: "Step-by-step guide with code examples...",
    body: `{first_name},

Here's what crypto-shredding actually looks like in code:

**The 3-step process:**

1. **Encrypt** sensitive data with a user-specific encryption key
2. **Store** the key in a separate, secure key management system
3. **Destroy** the key when the user requests erasure

Result? The data remains on-chain, but it's cryptographically unreadable.

**Why auditors love this:**
- It meets NIST standards
- Key destruction is immutable and provable
- No regulatory gray area

**Implementation timeline:**
- Phase 1: Key management infrastructure (2-4 weeks)
- Phase 2: Encryption layer (2-3 weeks)  
- Phase 3: Deletion API and key destruction (1-2 weeks)

Check Section 3 of the guide for the full implementation roadmap.

Want to see a live example? Book a technical deep-dive call: [Book Here]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 3,
    dayDelay: 4,
    subject: "The key management infrastructure you're probably missing",
    previewText: "What separates SOC 2-compliant systems from everyone else...",
    body: `{first_name},

Quick technical question:

Where do you store your encryption keys?

**Common wrong answers:**
- ❌ Same database as the data (instant audit failure)
- ❌ Environment variables (not scalable for per-user keys)
- ❌ Local filesystem (zero compliance trail)

**The correct answer:**
Cloud Key Management Service (KMS):
- AWS KMS, Google Cloud KMS, or Azure Key Vault
- Separate from your database
- Auditable access logs
- Hardware security modules (HSMs) for extra security

**Real example:**
A blockchain exchange came to us with all keys in their app config. Auditor said: "That's a critical finding." We moved them to AWS KMS in 3 weeks. Problem solved.

This is Section 4 of your guide. Implementation is straightforward if you use a managed KMS provider.

Need help designing your KMS architecture? Let's talk: [Book Call]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 4,
    dayDelay: 7,
    subject: "Proof of destruction: What auditors actually want to see",
    previewText: "Create an immutable audit trail for key destruction...",
    body: `{first_name},

Here's what your auditors will ask:

**"Can you prove that you destroyed the encryption key?"**

The answer must be: "Yes, and here's the log."

**What constitutes proof:**
1. **Audit log entry** showing key deletion timestamp
2. **KMS provider confirmation** (AWS, Google, Azure)
3. **Immutable record** (blockchain, append-only database, or audit log service)
4. **Cryptographic verification** that the key no longer exists

**Example audit trail:**

User deletion request: 2026-02-19 14:32:00 UTC
Key destruction initiated: 2026-02-19 14:32:15 UTC
AWS KMS key deleted: 2026-02-19 14:32:30 UTC
Audit log sealed: 2026-02-19 14:33:00 UTC
Proof hash: 0x7f3a9c...

This is exactly what auditors want to see.

Section 5 of your guide shows how to implement this logging system.

Need a template audit trail? I have one for blockchain use cases: [Request Template]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 5,
    dayDelay: 10,
    subject: "Free resource: Crypto-shredding implementation toolkit",
    previewText: "Architecture diagrams, code snippets, and audit templates...",
    body: `{first_name},

I've compiled everything you need into one place:

**Crypto-Shredding Implementation Toolkit**

Includes:
- Architecture diagrams (encryption layer + key management)
- Code snippets (AWS KMS integration example)
- Audit templates (proof of destruction checklist)
- 12-week implementation roadmap
- Auditor Q&A (questions they'll ask and answers that work)

Download it here: [Download Toolkit]

**Or let us do it for you:**

We offer crypto-shredding implementation as a service:
- $40K: Architecture review + recommendations (2 weeks)
- $200K: Full implementation + audit prep (8 weeks)
- $50K: Ongoing key management + compliance monitoring (monthly)

Book your free technical consultation: [Book Here]

Best,
The Halogate Team

P.S. The toolkit includes real production code from blockchain companies. You can adapt it directly to your stack.`,
  },
  {
    sequenceNumber: 6,
    dayDelay: 14,
    subject: "Critical: Key destruction window closes in 12 weeks",
    previewText: "Auditors are coming. Here's your timeline...",
    body: `{first_name},

If your next audit is within 6 months, you need to act now.

**Why 12 weeks?**

Crypto-shredding requires:
- Week 1-4: KMS infrastructure + encryption layer
- Week 5-8: Key destruction API + audit logging
- Week 9-12: Testing + auditor review + documentation

**What happens if you delay:**

- Week 13+: Rushing integration = security bugs
- Week 16+: Not enough time for auditor review
- Week 20+: Audit failure likely = regulatory attention

**The cost of delay:**
One company waited until 3 weeks before audit. They had to pay a premium for emergency consulting ($80K instead of $40K). Still almost failed.

Don't be that company.

Book your free timeline review: [Book Now]

We'll tell you honestly if you can make your deadline.

Best,
The Halogate Team

P.S. Key destruction can't be done overnight. Start now or expect audit surprises.`,
  },
  {
    sequenceNumber: 7,
    dayDelay: 21,
    subject: "Last chance: Crypto-shredding path forward",
    previewText: "What happens next is up to you...",
    body: `{first_name},

This is my final email in the crypto-shredding sequence.

Over the past 3 weeks, I've shared:
- ✅ What crypto-shredding actually is (and why it works)
- ✅ How to implement key management infrastructure
- ✅ How to create an immutable audit trail
- ✅ A complete implementation toolkit
- ✅ The timeline reality

**Where you are now:**

Either you have crypto-shredding on your roadmap, or you don't.

If you do: Great! We're here if you hit blockers.
If you don't: Fair enough. But you're carrying audit risk.

**Last offer:**

Book an assessment call in the next 7 days and I'll include:
- Free KMS architecture review ($5K value)
- Free key destruction checklist ($3K value)
- Priority support during implementation

Book here: [Final Offer Link]

Otherwise, I'll stop emailing you. Access your toolkit anytime at [Resource Link].

Best of luck securing your blockchain,
The Halogate Team

P.S. Crypto-shredding isn't optional anymore. Auditors expect it. Regulators require it.`,
  },
];

// MiCA Tool Sequence
const micaToolSequence: NurtureEmail[] = [
  {
    sequenceNumber: 1,
    dayDelay: 0,
    subject: "Your MiCA Readiness Tool + Day 1 Action Item",
    previewText: "The EU regulation that's about to hit every crypto company...",
    body: `Hi {first_name},

Thanks for downloading the MiCA Readiness Tool!

You should have received the PDF in a separate email.

**What is MiCA, really?**

Markets in Crypto-Assets (MiCA) is the EU's comprehensive regulatory framework for crypto assets and service providers. It goes live in phases:
- ✅ Q2 2023: Stablecoin rules (already in effect)
- ✅ Q4 2023: Full regulation (in effect)
- ⏳ Your company: Likely out of compliance

**Why it matters to you:**
- Affects any crypto company with EU users
- Criminal penalties for non-compliance
- ~€50M fines for serious violations
- Asset classification is mandatory

**Your day 1 action:**
Determine your asset classification under MiCA Article 5. Your tool has the decision tree in Section 2.

Is your token a stablecoin, e-money token, or crypto asset? This determines everything that follows.

Need clarity? Reply to this email and I'll help classify.

Best,
The Halogate Team

P.S. Most projects think "We're not in the EU, so MiCA doesn't apply." Wrong. If you have one EU user, it applies.`,
  },
  {
    sequenceNumber: 2,
    dayDelay: 2,
    subject: "MiCA Compliance Requirements: The Hidden Costs",
    previewText: "What you actually need to do to stay legal...",
    body: `{first_name},

Here's what MiCA requires, depending on your asset classification:

**For Stablecoin Issuers:**
- Authorized by financial regulator in EU
- Reserve requirements (backing 1:1 with EUR/assets)
- Annual audits
- Public disclosure of reserves
- Price stability monitoring

**For E-Money Token Issuers:**
- Capital requirements (~2% of liabilities)
- Prudential controls
- Customer protection procedures
- Regulatory authorization

**For Other Crypto Assets:**
- Market abuse regulations
- KYC/AML compliance
- Transaction monitoring
- Client asset protection

**The timeline reality:**
Getting a single MiCA authorization takes 6-12 months minimum.

Section 3 of your tool shows the full compliance checklist for your asset type.

Need a custom timeline? Book a regulatory assessment: [Book Here]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 3,
    dayDelay: 4,
    subject: "The authorization process: What regulators actually check",
    previewText: "Real audit items from actual MiCA applications...",
    body: `{first_name},

When you apply for MiCA authorization, regulators check:

**Governance & Structure:**
- Board composition and qualifications
- Risk management framework
- Compliance officer designation
- Clear reporting lines

**Financial Requirements:**
- Proof of capital/reserves
- Audited financial statements
- Quarterly reporting systems
- Liquidity management

**Technical Security:**
- Cold/hot wallet architecture
- Incident response plan
- Cybersecurity audit
- Business continuity procedures

**Customer Protection:**
- Segregated customer assets
- Insurance or guarantee fund
- Complaint handling procedures
- Data protection (GDPR compliance)

**Real example:**
A stablecoin issuer came to us with a raw MiCA application. The regulator asked 47 detailed questions. It took them 18 months to answer them all. They were missing:
- Proof of 1:1 reserves
- Auditor's sign-off on stability mechanisms
- Evidence of capital adequacy

We helped them get organized. Authorization approved in the next round.

Section 4 of your tool has the exact regulator questionnaire with sample answers.

Want expert guidance? Let's talk: [Book Call]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 4,
    dayDelay: 7,
    subject: "MiCA Phase-In Timeline: When Do You Need to Be Compliant?",
    previewText: "Your company's critical dates and deadlines...",
    body: `{first_name},

Let me be clear: MiCA compliance is NOT optional.

**Timeline:**
- Today (2026): You're technically already non-compliant if you haven't applied
- Next 6 months: Regulators ramp up enforcement
- Next 12 months: First companies face penalties
- Next 24 months: Full enforcement = criminal liability

**Phase-in for existing projects:**
If you were operating before MiCA went live (Dec 2023), you have transitional rules:
- 2-year phase-in for most obligations
- But authorization applications are NOT waived
- You must apply now (or face shutdown risk)

**What we're seeing:**
- Small projects: Getting authorization in 9-12 months
- Medium projects: 12-18 months (regulatory back-and-forth)
- Large projects: 18-24 months (complex structures)

**Bottom line:**
If you don't have a regulatory roadmap by Q2 2026, you're behind.

Your MiCA tool has a critical path timeline in Section 5.

Don't wait. Book your regulatory strategy session: [Book Now]

Best,
The Halogate Team

P.S. Regulators are actively shutting down non-compliant projects. This is not theoretical risk.`,
  },
  {
    sequenceNumber: 5,
    dayDelay: 10,
    subject: "Free Resource: MiCA Compliance Toolkit for Crypto Projects",
    previewText: "Templates, checklists, and regulator correspondence samples...",
    body: `{first_name},

I've assembled everything you need into one place:

**MiCA Compliance Toolkit**

Includes:
- Asset classification decision tree (with examples)
- Regulatory authorization checklist
- Sample regulator questionnaire + answers
- Financial modeling templates (reserve requirements)
- 24-month compliance roadmap
- KYC/AML procedures for MiCA
- Sample investor disclosure language

Download it here: [Download Toolkit]

**Or let us manage the entire process:**

We offer MiCA authorization as a service:
- €50K: Compliance assessment + roadmap (4 weeks)
- €400K: Full authorization support (12-18 months)
- €30K/month: Ongoing regulatory compliance + reporting

Book your free regulatory consultation: [Book Here]

Best,
The Halogate Team

P.S. The toolkit is used by 40+ crypto projects across Europe. Most are now authorized or in final application stages.`,
  },
  {
    sequenceNumber: 6,
    dayDelay: 14,
    subject: "Critical: Your MiCA Application Window Is Closing",
    previewText: "Act now or face forced shutdown in 18 months...",
    body: `{first_name},

I need to be direct: You're running out of time.

**Why NOW:**

Early applicants get:
- Lighter regulatory scrutiny
- Faster approval times
- Transitional support from regulators
- Less enforcement attention

Late applicants get:
- Intense regulatory scrutiny
- 12-24 month approval delays
- Forced shutdown notices
- Potential enforcement actions

**What happens next:**

1. **Next 3 months:** Submit application with complete dossier
2. **Months 3-12:** Regulatory Q&A (expect 50+ questions)
3. **Months 12-18:** Authorization approval or denial

**If you miss the window:**

Your project gets a "wind-down notice" and has 12 months to exit EU markets. No new users. No new assets. Existing customers demand refunds.

We've seen this happen. It's brutal.

**Your move:**
Book a regulatory assessment in the next 7 days. We'll tell you:
- Whether your project can achieve MiCA authorization
- The realistic timeline
- The budget required
- The regulatory risks

Book here: [Book Now]

Best,
The Halogate Team

P.S. This is not fear mongering. This is regulatory reality in 2026.`,
  },
  {
    sequenceNumber: 7,
    dayDelay: 21,
    subject: "Last Message: Your MiCA Path Forward",
    previewText: "What happens next is your decision...",
    body: `{first_name},

This is my final email in the MiCA readiness sequence.

Over the past 3 weeks, I've shared:
- ✅ What MiCA actually is and why it matters
- ✅ The compliance requirements for your asset type
- ✅ What regulators actually check during authorization
- ✅ The critical timeline reality
- ✅ A complete compliance toolkit

**Where you stand:**

Either you're building a MiCA authorization strategy, or you're hoping the problem goes away.

Spoiler: It won't.

**Last offer:**

Book an assessment call in the next 7 days and I'll include:
- Free asset classification review ($8K value)
- Free regulatory risk analysis ($5K value)
- 30-day compliance roadmap ($10K value)

Book here: [Final Offer Link]

Otherwise, I'll stop emailing you. Your toolkit is always available at [Resource Link].

Whether you work with us or not, please take MiCA seriously. Your company depends on it.

Best of luck with authorization,
The Halogate Team

P.S. We've helped 40+ projects navigate MiCA. You're not the first, and you won't be the last. But the sooner you start, the better the outcome.`,
  },
];

// SOC 2 Prep Sequence
const soc2PrepSequence: NurtureEmail[] = [
  {
    sequenceNumber: 1,
    dayDelay: 0,
    subject: "Your SOC 2 Audit Prep Guide + Honest Assessment",
    previewText: "What SOC 2 Type II actually requires (spoiler: it's a lot)...",
    body: `Hi {first_name},

Thanks for downloading the SOC 2 Audit Prep Guide!

You should have received the PDF in a separate email.

**Real talk: What is SOC 2 Type II?**

It's a security & compliance certification that your enterprise customers are demanding. Not asking for—demanding.

**Why it matters:**
- Most enterprise contracts require it
- ~60% of enterprise RFPs include SOC 2 language
- Missing it = lost deals
- It's a 6-12 month audit process

**The hard truth:**
SOC 2 Type II audits fail 40% of the time on first attempt. Why? Companies underestimate the scope.

**Quick assessment for you:**
Do you currently have:
- ✅ Formal security policies documented?
- ✅ Change management procedures?
- ✅ Incident response plan?
- ✅ Audit logs for all admin access?

If you answered "no" to any, you need this prep guide.

Section 2 has the complete SOC 2 scope breakdown. Review it honestly.

Need clarity on what's required? Reply to this email.

Best,
The Halogate Team

P.S. Most first-time SOC 2 projects take 9-12 months. Plan accordingly.`,
  },
  {
    sequenceNumber: 2,
    dayDelay: 2,
    subject: "The 5 Trust Service Criteria Auditors Check",
    previewText: "CC (Control Criteria) that will make or break your audit...",
    body: `{first_name},

Here's what SOC 2 Type II auditors actually examine:

**Security (CC6-CC9):**
- Logical access controls (authentication, authorization)
- Network segmentation
- Encryption in transit and at rest
- Vulnerability management

**Availability (A1):**
- System uptime monitoring
- Disaster recovery procedures
- Incident response capabilities
- Business continuity planning

**Processing Integrity (PI1):**
- Data validation controls
- Complete and accurate processing
- Timeliness of transactions
- System monitoring

**Confidentiality (C1):**
- Data classification policies
- Access restrictions
- Encryption policies
- Data handling procedures

**Privacy (P1-P8):**
- GDPR/CCPA compliance
- Data retention policies
- User consent management
- Privacy breach procedures

**The audit process:**
Auditor observes your controls for 6+ months and verifies they actually work in practice.

Section 3 of your guide shows the full control matrix with examples.

Which criteria concerns you most? Book a technical walkthrough: [Book Here]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 3,
    dayDelay: 4,
    subject: "Common SOC 2 Failures: Avoid These at All Costs",
    previewText: "Real audit failures and what you can do about them...",
    body: `{first_name},

After 100+ SOC 2 audits, here's what fails repeatedly:

**#1 Failure: No Formal Policies**
Problem: "We do it this way" ≠ formal policy
Auditor says: "Show me the written policy"
Your response: 😬

Fix: Document everything. Change management, access controls, incident response, data retention. Minimum 12 documented policies.

**#2 Failure: Logging Gaps**
Problem: "We log most things"
Auditor checks: Finds admin access with no audit trail
Result: Automatic exception

Fix: Comprehensive logging for privileged access, database changes, and configuration changes. Must be immutable.

**#3 Failure: Untested Backups**
Problem: "We have backups"
Auditor asks: "When was the last successful restore?"
Your answer: "Uh... never?"

Result: Critical finding. Backup strategy must include regular testing.

**#4 Failure: No Incident Response Plan**
Problem: "We'll figure it out if something happens"
Auditor says: That's a failure

Fix: Written plan with clear escalation, notification procedures, and evidence preservation.

**#5 Failure: Inadequate Access Controls**
Problem: All admins have full production access
Auditor says: No segregation of duties
Result: Major exception

Fix: Implement least privilege. Different roles need different access levels.

Section 4 of your guide has detailed remediation steps for each failure type.

Want to assess your current risk? Book an audit readiness review: [Book Now]

Best,
The Halogate Team`,
  },
  {
    sequenceNumber: 4,
    dayDelay: 7,
    subject: "Your SOC 2 Timeline: When Do You Actually Need to Start?",
    previewText: "The 12-month reality (and why you can't compress it)...",
    body: `{first_name},

Let me be clear about timelines:

**SOC 2 Type II audit duration: Minimum 6 months**

Why?
- Auditor must observe controls in operation over 6+ months
- Can't fake security with a 2-week sprint
- Can't compress time—it's a contractual requirement

**The realistic 12-month timeline:**

**Month 1-3: Assessment & Remediation**
- Assess current state
- Document gaps
- Implement missing controls
- Set up audit logging

**Month 4-9: Operating Period**
- Let controls run for 6 months (audit requirement)
- Auditor observes from the sidelines
- Weekly/monthly control testing
- Evidence collection

**Month 10-12: Audit & Report**
- Final audit validation
- Auditor drafts report
- Management responses to findings
- Final SOC 2 report issuance

**What happens if you start late:**

- Start now (Feb 2026): Ready by Feb 2027 ✅
- Start in 6 months (Aug 2026): Ready by Aug 2027 ❌
- Customer asks in August: Too late!

**The catch:**
Most companies underestimate the prep phase (Month 1-3). It usually takes 3-4 months, not 1.

Real timeline? 3 months prep + 6 months observation + 3 months audit = 12 months minimum.

Section 5 has your critical path timeline.

Ready to get started? Book your audit readiness assessment: [Book Here]

Best,
The Halogate Team

P.S. I've never seen SOC 2 compressed successfully. Start now or miss your deadline.`,
  },
  {
    sequenceNumber: 5,
    dayDelay: 10,
    subject: "Free Resource: SOC 2 Implementation Toolkit",
    previewText: "Policies, control matrix, and audit evidence templates...",
    body: `{first_name},

I've compiled everything you need to pass SOC 2:

**SOC 2 Implementation Toolkit**

Includes:
- 15 required SOC 2 policies (ready to customize)
- Complete control matrix (CC1-CC9, A1, PI1, C1, P1-P8)
- Audit evidence collection checklist
- Access control templates
- Incident response plan template
- Backup & disaster recovery procedures
- Change management workflow
- 12-month audit timeline

Download it here: [Download Toolkit]

**Or let us do the heavy lifting:**

We offer full SOC 2 implementation:
- $60K: Audit readiness assessment + remediation plan (8 weeks)
- $400K: Full implementation + audit support (12 months)
- $50K/quarter: Post-audit monitoring + compliance

Book a free SOC 2 consultation: [Book Here]

Best,
The Halogate Team

P.S. The toolkit is used by 100+ companies. It directly maps to auditor requirements.`,
  },
  {
    sequenceNumber: 6,
    dayDelay: 14,
    subject: "The Window Is Closing: Your SOC 2 Deadline Reality",
    previewText: "If you want SOC 2 by next year, act now...",
    body: `{first_name},

Quick math:

Today is Feb 2026. If you want SOC 2 by Feb 2027, you have to start implementing NOW.

**Here's why:**

- You need 3 months to get your foundation solid
- Then 6 months of observation (non-negotiable)
- Then 3 months for audit & finalization

That's 12 months total. You're already 2 months into the calendar.

**What happens if you delay:**

- Wait until June (4 months from now): Ready by June 2027 (miss your window)
- Wait until September: Ready by September 2027 (way too late)
- Customers ask in October: "When will you have SOC 2?" Your answer: "Next year... maybe"

**The damage:**
Lost enterprise deals. Your competitors get the business. You're stuck at SMB market.

**Your move:**

If you want SOC 2 readiness in 2026, book an assessment in the next 14 days:

[Book Now]

We'll tell you:
- Exactly what you need to fix
- The realistic timeline
- The budget required
- Whether you can make your deadline

Don't leave this to chance.

Best,
The Halogate Team

P.S. Enterprise customers are asking NOW. Every week you delay is a deal at risk.`,
  },
  {
    sequenceNumber: 7,
    dayDelay: 21,
    subject: "Final Message: Your SOC 2 Path Forward",
    previewText: "What happens next is your choice...",
    body: `{first_name},

This is my final email in the SOC 2 prep sequence.

Over the past 3 weeks, I've shared:
- ✅ What SOC 2 Type II actually requires
- ✅ The 5 trust service criteria auditors check
- ✅ Common failures that fail audits (and how to avoid them)
- ✅ The realistic timeline (12 months minimum)
- ✅ Complete implementation toolkit

**Where you stand:**

Either you're building a SOC 2 implementation plan, or you're hoping customers stop asking.

They won't.

**Last offer:**

Book an assessment call in the next 7 days and I'll include:
- Free control matrix review ($5K value)
- Free policy template customization ($3K value)
- SOC 2 roadmap aligned with your business timeline ($5K value)

Book here: [Final Offer Link]

Otherwise, I'll stop emailing you. Your toolkit remains available at [Resource Link].

Whether you work with us or not, please take SOC 2 seriously. Your enterprise sales depend on it.

Best of luck with your certification,
The Halogate Team

P.S. We've helped 100+ companies achieve SOC 2. The companies that start now are the ones closing enterprise deals this year. The companies that wait are the ones scrambling next year.`,
  },
];

// ==================== EMAIL SENDING ====================

/**
 * Send a single email via AWS SES
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
  fromName?: string;
}): Promise<boolean> {
  try {
    const { to, subject, htmlBody, textBody, fromName = "Halogate" } = params;

    const fromEmail = process.env.AWS_SES_FROM_EMAIL || "noreply@halogate.com";

    const command = new SendEmailCommand({
      FromEmailAddress: `${fromName} <${fromEmail}>`,
      Destination: {
        ToAddresses: [to],
      },
      Content: {
        Simple: {
          Subject: {
            Data: subject,
            Charset: "UTF-8",
          },
          Body: {
            Html: {
              Data: htmlBody,
              Charset: "UTF-8",
            },
            Text: {
              Data: textBody || htmlBody.replace(/<[^>]*>/g, ""), // Strip HTML tags for text version
              Charset: "UTF-8",
            },
          },
        },
      },
      ConfigurationSetName: process.env.AWS_SES_CONFIGURATION_SET,
    });

    await sesClient.send(command);

    logger.info("[EmailNurture] Email sent successfully", {
      to,
      subject,
    });

    return true;
  } catch (error) {
    logger.error("[EmailNurture] Failed to send email", {
      error,
      to: params.to,
    });
    return false;
  }
}

/**
 * Subscribe a contact to a nurture sequence
 */
export async function subscribeToNurture(contact: EmailContact): Promise<void> {
  try {
    const { email, firstName, company, leadMagnet } = contact;

    // Store subscription in database for tracking
    await db.execute(sql`
      INSERT INTO email_nurture_subscriptions (id, email, first_name, company, lead_magnet, subscribed_at, current_sequence_number)
      VALUES (${nanoid()}, ${email}, ${firstName || ""}, ${company || ""}, ${leadMagnet}, NOW(), 0)
      ON CONFLICT (email, lead_magnet) DO NOTHING
    `);

    // Send immediate delivery email (Email 1)
    const sequence = getNurtureSequence(leadMagnet);
    const firstEmail = sequence[0];

    if (firstEmail) {
      const personalizedBody = firstEmail.body
        .replace(/{first_name}/g, firstName || "there")
        .replace(/{company}/g, company || "your company");

      await sendEmail({
        to: email,
        subject: firstEmail.subject,
        htmlBody: convertMarkdownToHtml(personalizedBody),
        textBody: personalizedBody,
      });
    }

    logger.info("[EmailNurture] Contact subscribed to nurture sequence", {
      email,
      leadMagnet,
    });
  } catch (error) {
    logger.error("[EmailNurture] Failed to subscribe contact", {
      error,
      contact,
    });
    throw error;
  }
}

/**
 * Process nurture sequence emails (called by cron job)
 *
 * This should be run daily to send scheduled nurture emails
 */
export async function processNurtureSequence(): Promise<void> {
  try {
    // Get all active subscriptions that are due for their next email
    const dueSubscriptions = await db.execute(sql`
      SELECT id, email, first_name, company, lead_magnet, subscribed_at, current_sequence_number
      FROM email_nurture_subscriptions
      WHERE unsubscribed_at IS NULL
        AND completed_at IS NULL
        AND current_sequence_number < 7
    `);

    for (const sub of dueSubscriptions.rows) {
      const leadMagnet = sub.lead_magnet as LeadMagnetType;
      const sequence = getNurtureSequence(leadMagnet);
      const nextEmailIndex = (sub.current_sequence_number as number) + 1;

      if (nextEmailIndex >= sequence.length) {
        // Sequence complete
        await db.execute(sql`
          UPDATE email_nurture_subscriptions
          SET completed_at = NOW()
          WHERE id = ${sub.id}
        `);
        continue;
      }

      const nextEmail = sequence[nextEmailIndex];
      const subscribedAt = new Date(sub.subscribed_at as string);
      const daysSinceSubscribe = Math.floor(
        (Date.now() - subscribedAt.getTime()) / (1000 * 60 * 60 * 24),
      );

      // Check if it's time to send this email
      if (daysSinceSubscribe >= nextEmail.dayDelay) {
        const personalizedBody = nextEmail.body
          .replace(/{first_name}/g, (sub.first_name as string) || "there")
          .replace(/{company}/g, (sub.company as string) || "your company");

        const sent = await sendEmail({
          to: sub.email as string,
          subject: nextEmail.subject,
          htmlBody: convertMarkdownToHtml(personalizedBody),
          textBody: personalizedBody,
        });

        if (sent) {
          // Update sequence number
          await db.execute(sql`
            UPDATE email_nurture_subscriptions
            SET current_sequence_number = ${nextEmailIndex},
                last_email_sent_at = NOW()
            WHERE id = ${sub.id}
          `);
        }
      }
    }

    logger.info("[EmailNurture] Nurture sequence processing complete");
  } catch (error) {
    logger.error("[EmailNurture] Failed to process nurture sequence", { error });
    throw error;
  }
}

/**
 * Unsubscribe a contact from nurture emails
 */
export async function unsubscribeFromNurture(
  email: string,
  leadMagnet?: LeadMagnetType,
): Promise<void> {
  try {
    if (leadMagnet) {
      // Unsubscribe from specific sequence
      await db.execute(sql`
        UPDATE email_nurture_subscriptions
        SET unsubscribed_at = NOW()
        WHERE email = ${email} AND lead_magnet = ${leadMagnet}
      `);
    } else {
      // Unsubscribe from all sequences
      await db.execute(sql`
        UPDATE email_nurture_subscriptions
        SET unsubscribed_at = NOW()
        WHERE email = ${email}
      `);
    }

    logger.info("[EmailNurture] Contact unsubscribed", { email, leadMagnet });
  } catch (error) {
    logger.error("[EmailNurture] Failed to unsubscribe contact", { error, email });
    throw error;
  }
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Simple Markdown to HTML converter for email bodies
 */
function convertMarkdownToHtml(markdown: string): string {
  return markdown
    .split("\n\n")
    .map((paragraph) => {
      // Headers
      if (paragraph.startsWith("# ")) {
        return `<h1>${paragraph.substring(2)}</h1>`;
      }
      if (paragraph.startsWith("## ")) {
        return `<h2>${paragraph.substring(3)}</h2>`;
      }
      if (paragraph.startsWith("### ")) {
        return `<h3>${paragraph.substring(4)}</h3>`;
      }

      // Bold
      paragraph = paragraph.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

      // Lists
      if (paragraph.trim().startsWith("-") || paragraph.trim().startsWith("•")) {
        const items = paragraph
          .split("\n")
          .map((line) => line.trim().substring(1).trim())
          .filter(Boolean)
          .map((item) => `<li>${item}</li>`)
          .join("");
        return `<ul>${items}</ul>`;
      }

      // Regular paragraphs
      return `<p>${paragraph.replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");
}
