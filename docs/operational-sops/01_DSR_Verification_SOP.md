# Data Subject Rights (DSR) Verification SOP

**Document ID:** DSR-SOP-001
**Version:** 1.0
**Last Updated:** 2026-01-07
**Owner:** Data Protection Officer
**Compliance Framework:** GDPR Art. 12, CCPA §1798.100, LGPD Art. 18

## Purpose

This Standard Operating Procedure (SOP) establishes the mandatory verification process for Data Subject Access Requests (DSARs) to prevent social engineering attacks and unauthorized data disclosure while ensuring timely compliance with privacy regulations.

## Scope

This SOP applies to all DSAR requests including:

- Right to Access / Know
- Right to Rectification / Correction
- Right to Erasure / Deletion
- Right to Data Portability
- Right to Opt-Out of Sale/Sharing

## The "No-Wallet-Link" Rule

**CRITICAL SECURITY CONTROL:** If a user requests data but cannot prove ownership of the private key associated with a wallet address, **DO NOT** link the wallet address to the PII in the response.

### Rationale

In blockchain environments, wallet addresses are pseudonymous identifiers. Linking them to PII without proper verification creates a social engineering vulnerability where attackers could:

1. Submit DSAR requests for known wallet addresses
2. Obtain identity information about wallet holders
3. Use this information for targeted attacks or extortion

## Verification Tiers

### Tier 1: Non-Sensitive Information Requests

**Applicable to:** Basic account information, marketing preferences, login history (without IP addresses)

**Verification Requirements:**

- ✅ Email verification via secure link sent to registered email address
- ✅ Link must expire within 24 hours
- ✅ User must be logged into their account OR complete email verification

**Timeline:** 2-3 business days

**Procedure:**

1. Receive DSAR request via web form or privacy@[company].com
2. Log request in Privacy Ticket System with unique ID (format: `DSAR-YYYY-MMDD-####`)
3. Send email verification link to registered email address
4. Upon verification, export Tier 1 data package
5. Deliver via secure portal (encrypted, password-protected)
6. Password sent via separate channel (SMS to registered phone number)

---

### Tier 2: Full Data Export

**Applicable to:** Complete personal data export including transaction history, KYC documents (redacted), account settings

**Verification Requirements:**

- ✅ Email verification (as above)
- ✅ **AND** SMS verification code to registered phone number
- ✅ **OR** Authenticator app verification (TOTP code)
- ✅ User must answer 2 out of 3 security questions:
  - Date of last account activity
  - Last 4 digits of payment method on file
  - Recent transaction amount (if applicable)

**Timeline:** 5-10 business days

**Procedure:**

1. Complete Tier 1 verification steps
2. Send SMS verification code (6-digit, expires in 10 minutes)
3. Verify security questions against database records
4. If verification fails, escalate to DPO for manual review
5. Upon successful verification:
   - Export full data package in machine-readable format (JSON/CSV)
   - Include data dictionary explaining each field
   - Redact sensitive identifiers (full SSN, full payment card numbers)
6. Deliver via encrypted portal with audit logging

---

### Tier 3: Deletion / Erasure Requests

**Applicable to:** Permanent account deletion, PII erasure, right to be forgotten

**Verification Requirements:**

- ✅ Email verification
- ✅ **AND** SMS verification
- ✅ **AND** Video Liveness Check using KYC vendor's re-verification feature
- ✅ For high-value accounts (>$10k transaction volume): Additional phone call verification

**Timeline:** 10-15 business days (includes 7-day grace period before irreversible deletion)

**Procedure:**

1. Complete Tier 2 verification steps
2. Initiate video liveness check:
   - Use KYC vendor API (e.g., Onfido, Jumio) to request re-verification
   - User must complete live video selfie matching original KYC photo
   - System verifies match score >85%
3. For high-value accounts:
   - Privacy team schedules verification call
   - User must verbally confirm last 3 transactions
   - Call is recorded and stored in audit log
4. **Grace Period Warning:**
   - Send email notification: "Your deletion request will be processed in 7 days"
   - Provide cancellation link in case of compromised account
5. After 7-day grace period:
   - Execute Crypto-Shredding protocol (see DSR-SOP-002)
   - Issue Certificate of Destruction
6. Final confirmation sent to user's email address

---

## Wallet Ownership Verification Protocol

### For requests involving wallet address linkage:

**Method 1: Signature Verification (Preferred)**

```
User must sign a message with their private key:
Message: "I verify ownership of this wallet for DSAR-[TICKET-ID] on [DATE]"
Signature: [User provides signature]
```

**Verification Steps:**

1. User provides wallet address and signed message
2. System verifies signature using `ecrecover` or equivalent
3. Only upon successful verification, link wallet data to PII export

**Method 2: Small Transaction Verification (Fallback)**

1. System generates unique verification code (e.g., `VER-7829`)
2. User must send a micro-transaction (0.001 ETH or equivalent) with the code in transaction memo
3. System monitors blockchain for transaction with matching code
4. Upon confirmation, verify wallet ownership

---

## Failed Verification Handling

### Scenario 1: User Cannot Complete Verification

- Document failed attempt in ticket system
- Send email with alternative verification options
- Offer phone call with Privacy Lead for manual verification
- If user still cannot verify after 3 attempts, deny request with explanation

### Scenario 2: Suspected Fraud

- Immediately escalate to Security Team and DPO
- Freeze associated accounts pending investigation
- Document all communication attempts
- If fraud confirmed, file incident report and notify user via registered email

### Scenario 3: Deceased User

- Require death certificate and proof of legal authority (executor, power of attorney)
- Verify with legal counsel before proceeding
- Follow special handling procedures for deceased user data

---

## Verification Tier Decision Matrix

| Request Type          | Risk Level | Verification Tier            | Timeline   |
| --------------------- | ---------- | ---------------------------- | ---------- |
| Marketing preferences | Low        | Tier 1                       | 2-3 days   |
| Login history         | Low        | Tier 1                       | 2-3 days   |
| Full data export      | Medium     | Tier 2                       | 5-10 days  |
| Transaction history   | Medium     | Tier 2                       | 5-10 days  |
| KYC document access   | Medium     | Tier 2                       | 5-10 days  |
| Account deletion      | High       | Tier 3                       | 10-15 days |
| PII erasure           | High       | Tier 3                       | 10-15 days |
| Wallet-PII linkage    | High       | Tier 3 + Wallet verification | 10-15 days |

---

## Compliance Requirements

### GDPR (EU Users)

- **Timeline:** 30 calendar days (extendable to 60 with notification)
- **Free of Charge:** First request free; subsequent requests may incur reasonable fee
- **Format:** Machine-readable format required for portability requests

### CCPA (California Users)

- **Timeline:** 45 calendar days (extendable to 90 with notification)
- **Frequency:** Maximum 2 verifiable consumer requests per 12-month period
- **Verification:** Must use "reasonable methods" considering sensitivity

### LGPD (Brazil Users)

- **Timeline:** 15 days (per National Data Protection Authority guidance)
- **Language:** Response must be in Portuguese if requested
- **Encarregado:** DPO contact must be clearly provided

---

## Quality Assurance & Audit Trail

### Every DSAR Must Log:

1. ✅ Request received timestamp
2. ✅ User identifier (email, UUID - never wallet address in clear)
3. ✅ Verification method(s) used
4. ✅ Verification success/failure timestamps
5. ✅ Data delivered timestamp
6. ✅ Delivery method
7. ✅ User acknowledgment of receipt (if applicable)

### Monthly Metrics to Track:

- Total DSARs received (by type and jurisdiction)
- Average verification time by tier
- Failed verification rate
- Suspected fraud incidents
- Regulatory timeline compliance rate (target: 100%)

---

## Training Requirements

All staff with DSAR processing access must:

- ✅ Complete annual Privacy Training (see SOP-003)
- ✅ Pass DSAR Verification Quiz (minimum 90% score)
- ✅ Participate in quarterly phishing simulation tests
- ✅ Review this SOP during onboarding and annually

---

## Emergency Override Protocol

**When to Use:** Regulatory authority submits legally binding data request with court order

**Procedure:**

1. DPO and Legal Counsel must jointly approve override
2. Document legal basis and authority information
3. Skip normal verification tiers
4. Deliver data via legally specified method
5. Notify user within 72 hours (unless legally prohibited)
6. Log override in audit trail with justification

---

## Appendices

### Appendix A: Email Verification Template

```
Subject: Verify Your Privacy Rights Request [DSAR-ID]

Dear [User],

We received your privacy rights request on [DATE]. To protect your information,
please verify your identity by clicking the secure link below:

[VERIFICATION LINK - expires in 24 hours]

If you did not make this request, please contact our Security Team immediately
at security@[company].com.

Reference ID: [DSAR-ID]
```

### Appendix B: SMS Verification Template

```
[COMPANY] Verification Code: [6-DIGIT-CODE]
Valid for 10 minutes.
Ref: [DSAR-ID]
Do not share this code.
```

### Appendix C: Grace Period Warning Template

```
Subject: IMPORTANT: Your Data Deletion Request Will Be Processed in 7 Days

Dear [User],

Your request to delete your account and personal data will be permanently
processed on [DATE + 7 DAYS].

⚠️ This action is IRREVERSIBLE. After this date:
- Your account will be permanently closed
- All personal data will be crypto-shredded
- You will not be able to recover any information

To CANCEL this request, click: [CANCELLATION LINK]

If you wish to proceed, no action is needed.

Reference ID: [DSAR-ID]
```

---

## Document Control

| Version | Date       | Author     | Changes         |
| ------- | ---------- | ---------- | --------------- |
| 1.0     | 2026-01-07 | DPO Office | Initial release |

**Next Review Date:** 2026-07-07
**Document Classification:** Internal - Confidential
**Related Documents:** DSR-SOP-002 (Crypto-Shredding), Privacy-SOP-003 (Training Manual)
