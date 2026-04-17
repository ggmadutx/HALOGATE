# GDPR Compliance Checklist for Blockchain Companies

**The 10-Point Self-Assessment**

---

## How to Use This Checklist

Rate your organization on each item:
- ✅ **Fully Compliant** - We have this documented and implemented
- ⚠️ **Partially Compliant** - We have this but gaps exist
- ❌ **Non-Compliant** - We haven't addressed this
- ❓ **Uncertain** - We're not sure if we comply

**Scoring:**
- 8-10 ✅ = Strong compliance posture
- 5-7 ✅ = Moderate gaps, need attention
- <5 ✅ = Critical gaps, audit risk

---

## 1. Legal Basis for Processing (GDPR Article 6)

**What GDPR Requires:**
You must have a lawful basis for processing personal data. For blockchain companies, this is typically:
- Consent (for optional features)
- Contract (for delivering services)
- Legal obligation (for AML/KYC)

**Self-Assessment:**

Do you clearly document which legal basis you use for each type of data processing?

- [ ] ✅ Yes, documented in privacy policy
- [ ] ⚠️ Partially, some gaps
- [ ] ❌ No documentation
- [ ] ❓ Uncertain

Can you prove consent was freely given (not bundled with service acceptance)?

- [ ] ✅ Yes, unbundled consent flows
- [ ] ⚠️ Some features bundled
- [ ] ❌ All bundled together
- [ ] ❓ Uncertain

**Red Flags:**
- ❌ Using "legitimate interest" for profiling or advertising without balancing test
- ❌ Requiring consent for core service functionality
- ❌ No documentation of legal basis decisions

---

## 2. Data Minimization (GDPR Article 5(1)(c))

**What GDPR Requires:**
Collect only data that is "adequate, relevant, and limited to what is necessary."

**Self-Assessment:**

Do you store only the minimum PII needed for your service?

- [ ] ✅ Yes, documented minimization policy
- [ ] ⚠️ Collect more than strictly needed
- [ ] ❌ Collect "just in case" data
- [ ] ❓ Haven't assessed

Have you implemented the "3-tier storage" architecture?
- Tier 1: Blockchain (hashes only, zero PII)
- Tier 2: Database (pseudonymous UUIDs)
- Tier 3: Encrypted vault (sensitive PII)

- [ ] ✅ Yes, 3-tier architecture implemented
- [ ] ⚠️ 2-tier (blockchain + database)
- [ ] ❌ PII stored directly on-chain
- [ ] ❓ Uncertain about architecture

**Red Flags:**
- ❌ Email addresses, names, or government IDs stored on public blockchain
- ❌ Collecting data "because we might need it someday"
- ❌ No documented data retention policy

**Critical Question for Blockchain:**
🔍 **Have you written ANY personal data to a public blockchain that could identify a user?**

If yes, this is a GDPR violation. Immutable data = impossible deletion = non-compliance.

---

## 3. Right to Erasure / "Right to be Forgotten" (GDPR Article 17)

**What GDPR Requires:**
Users can request deletion of their data within 30 days (with some exceptions for legal obligations like AML).

**Self-Assessment:**

Can you delete user data when requested?

- [ ] ✅ Yes, via crypto-shredding or similar method
- [ ] ⚠️ Can delete some data, but not all
- [ ] ❌ Cannot delete blockchain data
- [ ] ❓ Haven't implemented deletion

Do you use per-user encryption keys for PII storage?

- [ ] ✅ Yes, unique key per user
- [ ] ⚠️ Master key for all users
- [ ] ❌ No encryption or plaintext
- [ ] ❓ Uncertain about key structure

**Red Flags:**
- ❌ Response to deletion request: "Sorry, blockchain is immutable"
- ❌ No documented DSAR (Data Subject Access Request) procedure
- ❌ Deletion takes >30 days

**The Crypto-Shredding Test:**
When you "delete" a user's data, is it:
- [ ] ✅ Mathematically unrecoverable (key destroyed)
- [ ] ⚠️ Moved to archive (still readable)
- [ ] ❌ Marked as "deleted" but still in database
- [ ] ❓ We don't actually delete anything

---

## 4. Data Protection by Design & Default (GDPR Article 25)

**What GDPR Requires:**
Privacy must be built into your systems from the start, not added later.

**Self-Assessment:**

Do new features require Privacy Impact Assessments (PIAs) before launch?

- [ ] ✅ Yes, mandatory for all features
- [ ] ⚠️ Only for "high risk" features
- [ ] ❌ No PIA process
- [ ] ❓ What's a PIA?

Do your smart contracts emit events with PII (email, name, address)?

- [ ] ✅ No, all events use hashes or UUIDs
- [ ] ⚠️ Some events have PII
- [ ] ❌ Events contain plaintext PII
- [ ] ❓ Haven't audited events

Do you have pre-commit hooks to catch PII in code?

- [ ] ✅ Yes, privacy linter installed
- [ ] ⚠️ Manual code review only
- [ ] ❌ No checks
- [ ] ❓ What's a privacy linter?

**Red Flags:**
- ❌ Engineers deploy to production without privacy review
- ❌ PII variables in smart contract logs (e.g., `emit UserRegistered(email)`)
- ❌ Privacy is "something legal handles after we build it"

---

## 5. Data Processing Agreements (DPAs) with Vendors (GDPR Article 28)

**What GDPR Requires:**
Any vendor who processes user data on your behalf (KYC provider, analytics, email service) must sign a Data Processing Agreement.

**Self-Assessment:**

Do you have DPAs with all third-party processors?

- [ ] ✅ Yes, all vendors have signed DPAs
- [ ] ⚠️ Most vendors, some gaps
- [ ] ❌ No DPAs in place
- [ ] ❓ Uncertain which vendors need DPAs

Have you mapped all data flows to third parties?

- [ ] ✅ Yes, documented data flow map
- [ ] ⚠️ Partial mapping
- [ ] ❌ No mapping
- [ ] ❓ Uncertain about all flows

**Red Flags:**
- ❌ Using Google Analytics without DPA
- ❌ KYC vendor processes data without contract
- ❌ No vendor privacy assessment before integration

**Common Mistake:**
Just because a vendor "is GDPR compliant" doesn't mean you don't need a DPA. You're legally responsible for their handling of your users' data.

---

## 6. Cross-Border Data Transfers (GDPR Chapter V)

**What GDPR Requires:**
Transferring EU user data outside the EU requires specific legal mechanisms (Standard Contractual Clauses, adequacy decisions, etc.).

**Self-Assessment:**

Do you know where your user data is stored geographically?

- [ ] ✅ Yes, documented by region
- [ ] ⚠️ Know some locations
- [ ] ❌ Data stored in unspecified AWS regions
- [ ] ❓ No idea

Have you implemented Standard Contractual Clauses (SCCs) for US/non-EU transfers?

- [ ] ✅ Yes, SCCs in place
- [ ] ⚠️ Partially implemented
- [ ] ❌ No SCCs
- [ ] ❓ What are SCCs?

For China (PIPL): Do you store Chinese users' data in China?

- [ ] ✅ Yes, or we don't serve China
- [ ] ⚠️ Some data localized
- [ ] ❌ Chinese data stored outside China
- [ ] ❓ Not applicable / uncertain

**Red Flags:**
- ❌ EU user data stored on US servers without SCCs
- ❌ No Transfer Impact Assessment (TIA) for Schrems II
- ❌ Assuming "Privacy Shield" is still valid (it's not, since 2020)

---

## 7. Data Subject Rights (GDPR Articles 12-22)

**What GDPR Requires:**
Users have 8 rights, including access, rectification, erasure, and data portability. You must fulfill requests within 30 days.

**Self-Assessment:**

Do you have a documented DSAR (Data Subject Access Request) process?

- [ ] ✅ Yes, SOP with verification procedures
- [ ] ⚠️ Informal process
- [ ] ❌ No process
- [ ] ❓ What's a DSAR?

Can you export a user's complete data in machine-readable format?

- [ ] ✅ Yes, automated export
- [ ] ⚠️ Manual export possible
- [ ] ❌ Cannot export all data
- [ ] ❓ Haven't tested

Do you verify identity before fulfilling DSARs (to prevent social engineering)?

- [ ] ✅ Yes, multi-factor verification
- [ ] ⚠️ Email verification only
- [ ] ❌ No verification
- [ ] ❓ Uncertain about process

**Red Flags:**
- ❌ DSAR responses take >30 days
- ❌ Linking wallet addresses to PII without cryptographic proof of ownership
- ❌ Support team can fulfill DSARs without privacy team review

---

## 8. Records of Processing Activities (ROPA) (GDPR Article 30)

**What GDPR Requires:**
Maintain a detailed record of all data processing activities (what data, why, how long, who has access).

**Self-Assessment:**

Do you maintain a ROPA (Record of Processing Activities)?

- [ ] ✅ Yes, current and comprehensive
- [ ] ⚠️ Exists but outdated
- [ ] ❌ No ROPA
- [ ] ❓ What's a ROPA?

Is your ROPA updated when new features are launched?

- [ ] ✅ Yes, part of PIA process
- [ ] ⚠️ Updated periodically
- [ ] ❌ Never updated
- [ ] ❓ N/A (no ROPA)

**Red Flags:**
- ❌ ROPA last updated >1 year ago
- ❌ ROPA doesn't include blockchain data flows
- ❌ No one owns ROPA maintenance

**What Should Be in Your ROPA:**
- Category of data (name, email, wallet address, KYC docs)
- Purpose (AML compliance, service delivery, analytics)
- Legal basis (consent, contract, legal obligation)
- Retention period (5 years for AML, session-only for analytics)
- Third-party recipients (KYC vendor, email service)
- International transfers (US, China, etc.)

---

## 9. Incident Response & Breach Notification (GDPR Article 33)

**What GDPR Requires:**
Notify regulators within 72 hours of discovering a breach affecting EU users.

**Self-Assessment:**

Do you have a documented incident response plan for data breaches?

- [ ] ✅ Yes, with 72-hour timeline
- [ ] ⚠️ General security plan (not privacy-specific)
- [ ] ❌ No plan
- [ ] ❓ Uncertain

Can you identify which users were affected by a breach within 72 hours?

- [ ] ✅ Yes, logging allows user identification
- [ ] ⚠️ Would take >72 hours
- [ ] ❌ Cannot identify affected users
- [ ] ❓ Haven't tested

Do you know which EU Data Protection Authority (DPA) to notify?

- [ ] ✅ Yes, our lead supervisory authority is identified
- [ ] ⚠️ Think we know
- [ ] ❌ No idea
- [ ] ❓ Why does it matter?

**Red Flags:**
- ❌ Discovered breach 3 weeks ago, haven't notified anyone
- ❌ No monitoring to detect breaches
- ❌ Assuming "blockchain security means no breaches"

**Critical Deadlines:**
- **72 hours:** Notify Data Protection Authority (DPA)
- **Without undue delay:** Notify affected users (if high risk)

---

## 10. Data Protection Officer (DPO) & Governance (GDPR Article 37)

**What GDPR Requires:**
Some organizations must appoint a DPO. Even if not required, good governance demands privacy accountability.

**Self-Assessment:**

Do you need a DPO? (Required if you process sensitive data at scale or do systematic monitoring)

- [ ] ✅ Yes, and we have one appointed
- [ ] ⚠️ Yes, but no DPO appointed (non-compliant)
- [ ] ❌ No, not required
- [ ] ❓ Uncertain if required

Does your DPO/privacy lead have authority to block launches that pose privacy risk?

- [ ] ✅ Yes, DPO has veto power
- [ ] ⚠️ DPO can raise concerns but no veto
- [ ] ❌ Privacy team has no decision authority
- [ ] ❓ N/A

Do you have cross-functional privacy governance (DPO + CTO + Legal + Product)?

- [ ] ✅ Yes, monthly Privacy Council meetings
- [ ] ⚠️ Informal coordination
- [ ] ❌ Privacy team operates in isolation
- [ ] ❓ N/A

**Red Flags:**
- ❌ DPO reports to Marketing or Sales (conflict of interest)
- ❌ Engineers and lawyers never talk about privacy
- ❌ Privacy team learns about new features after launch

---

## SCORING YOUR ASSESSMENT

### Count Your Checkmarks

**✅ Fully Compliant:** ______ / 30

**⚠️ Partially Compliant:** ______ / 30

**❌ Non-Compliant:** ______ / 30

**❓ Uncertain:** ______ / 30

---

### Interpretation

**20-30 ✅ (Strong Compliance)**
You're doing well! Focus on closing the remaining gaps. Consider a professional audit to validate your self-assessment and identify edge cases.

**10-19 ✅ (Moderate Gaps)**
You have foundational policies but significant gaps remain. Priority: Address the ❌ items first, then improve ⚠️ items. Without action, you're at audit risk.

**<10 ✅ (Critical Gaps)**
You have major compliance gaps. High risk of:
- Failing SOC 2 / ISO audits
- Regulatory fines (up to €20M)
- Lost institutional clients
- Reputational damage

**Immediate action:** Book a privacy assessment to create a remediation roadmap.

---

## BLOCKCHAIN-SPECIFIC CRITICAL QUESTIONS

Answer these honestly:

### 1. The Immutability Test
**Have you written ANY of the following to a public blockchain?**
- [ ] User email addresses
- [ ] User names (real or username)
- [ ] IP addresses
- [ ] Government IDs (even redacted)
- [ ] Wallet addresses LINKED to real identities in same transaction

**If you checked ANY box:** You have a compliance crisis. This data cannot be deleted under GDPR Article 17.

### 2. The "Right to Erasure" Test
**When a user requests deletion, what happens?**
- [ ] We delete their encryption key (crypto-shredding) ✅
- [ ] We delete from database but data remains on blockchain ❌
- [ ] We tell them "blockchain is immutable, sorry" ❌
- [ ] We don't respond to deletion requests ❌

**If you didn't select the first option:** You're non-compliant with GDPR Article 17.

### 3. The Smart Contract Audit Test
**Have your smart contracts been audited for privacy (not just security)?**
- [ ] Yes, by privacy engineer ✅
- [ ] Yes, by security auditor (they don't check privacy) ⚠️
- [ ] No ❌

**Most audits check for security (reentrancy, overflow), not privacy (PII in events, linkability).**

---

## WHAT TO DO NEXT

### If You Have <10 ✅ (Critical)

**You need immediate help.**

❌ Don't wait for an audit to fail
❌ Don't wait for a regulatory inquiry
❌ Don't assume "no one has complained yet" means you're safe

✅ **Book a free privacy assessment:** [Link]
- 30-minute call
- Custom gap analysis
- Remediation timeline
- No obligation

---

### If You Have 10-19 ✅ (Moderate)

**You need a structured remediation plan.**

Focus areas:
1. Fix ❌ items first (non-compliance)
2. Document ❓ items (understand your systems)
3. Improve ⚠️ items (close gaps)
4. Get external validation (audit readiness)

**Download our full implementation guide:** [Link to resources]

---

### If You Have 20-30 ✅ (Strong)

**You're in good shape, but stay vigilant.**

Recommendations:
1. Get a professional audit to validate self-assessment
2. Focus on continuous compliance (laws change monthly)
3. Prepare for upcoming regulations (MiCA 2026, US federal law)
4. Consider ISO 27701 certification (proves compliance)

**Subscribe to regulatory updates:** [Link]

---

## COMMON MYTHS DEBUNKED

### Myth 1: "Blockchain is pseudonymous, so GDPR doesn't apply"
**Reality:** If wallet addresses CAN be linked to real identities (via KYC, IP logs, payment info), they're personal data under GDPR.

### Myth 2: "We're decentralized, so no one is the data controller"
**Reality:** If users interact with your interface/app, YOU are the controller for data you collect (even if smart contracts are decentralized).

### Myth 3: "Technical impossibility exempts us from GDPR"
**Reality:** No. "Blockchain is immutable" is not a legal defense. You must architect for compliance BEFORE writing to blockchain.

### Myth 4: "Our lawyer said we're GDPR compliant"
**Reality:** Did your lawyer review your actual code/architecture, or just write a privacy policy? Policies ≠ implementation.

### Myth 5: "We'll deal with this when we need SOC 2"
**Reality:** SOC 2 prep takes 6-12 months of evidence collection. Starting when you "need" it = delaying your audit by a year.

---

## THE BOTTOM LINE

**GDPR compliance for blockchain isn't optional.**

If you:
- Serve EU users (even 1%)
- Store any personal data
- Want institutional clients or partnerships
- Plan to get SOC 2 / ISO certified

**You MUST solve this.**

The good news: It's solvable. Crypto-shredding, 3-tier architecture, and proper governance make GDPR work on immutable blockchains.

**But you can't fake it. Auditors check implementation, not just policies.**

---

## GET EXPERT HELP

**We're the only GRC firm built exclusively for blockchain.**

✅ We've solved GDPR Article 17 on immutable ledgers
✅ We deploy working code, not just write policies
✅ 12 weeks to audit-ready (not 18 months)
✅ 100% SOC 2 pass rate (zero privacy findings)

**Book your free assessment:** [Website URL]
**Email us:** compliance@[your-company].com

---

**© 2026 [Your Company Name]. All rights reserved.**

*This checklist is for educational purposes and does not constitute legal advice. Consult with qualified privacy counsel for your specific situation.*

---

## PRINT-FRIENDLY VERSION

**Your Score:**
- ✅ Fully Compliant: ____ / 30
- ⚠️ Partially Compliant: ____ / 30
- ❌ Non-Compliant: ____ / 30
- ❓ Uncertain: ____ / 30

**Next Steps:**
1. ______________________________________
2. ______________________________________
3. ______________________________________

**Assessment Date:** _______________
**Reviewed By:** _______________
