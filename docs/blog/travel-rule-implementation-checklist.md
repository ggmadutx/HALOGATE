# Travel Rule Implementation Checklist: Complete Guide for Crypto Companies (2026)

**Publication Date:** January 2026
**Reading Time:** 18 minutes
**Category:** AML/CTF Compliance, Travel Rule
**Keywords:** travel rule crypto, FATF travel rule, crypto AML compliance, VASP travel rule 2026

---

## TL;DR

- **Travel Rule requires** VASPs/CASPs to share sender/beneficiary information for crypto transfers ≥$1,000/€1,000
- **Applies globally:** FATF guidance adopted by 200+ jurisdictions
- **EU enforcement:** MiCA Article 77 mandates full compliance for all CASPs starting December 30, 2024
- **Technical solutions:** 15+ protocols available (TRP, Sygna Bridge, Notabene, Shyft Network, etc.)
- **Penalties:** €5M+ fines or license revocation for non-compliance

---

## What is the Travel Rule?

The **Travel Rule** (FATF Recommendation 16) requires Virtual Asset Service Providers (VASPs) to:

1. **Collect** originator and beneficiary information for transfers ≥$1,000/€1,000
2. **Transmit** this information to the beneficiary VASP
3. **Screen** against sanctions lists before processing transfer
4. **Retain** records for 5 years minimum

**Origin:** Originally applied to banks (wire transfers), extended to crypto via FATF guidance in June 2019.

**Objective:** Prevent money laundering and terrorist financing by making crypto transfers as traceable as bank wires.

---

## Who Must Comply?

### **Entities Subject to Travel Rule**

✅ **Must Comply:**

- Centralized crypto exchanges (Coinbase, Binance, Kraken)
- Hosted wallet providers (Blockchain.com, Trust Wallet if custodial)
- Crypto OTC desks
- Payment processors (BitPay, Coinbase Commerce)
- Crypto ATM operators
- Custodians (Anchorage, BitGo, Fireblocks for hosted wallets)
- **All MiCA CASPs** offering transfer services (Article 3(13))

❌ **Exempt (for now):**

- Non-custodial wallets (users control private keys)
- Hardware wallet manufacturers (Ledger, Trezor)
- Blockchain validators/miners
- Pure DeFi protocols with no intermediary

**Gray Area:**

- DeFi frontends that facilitate transfers (evolving guidance)
- Cross-chain bridges (some regulators treating as VASPs)

---

## Required Information Fields

### **Minimum Data Collection (FATF Rec. 16)**

**For Originator (sender):**

1. Full name
2. Account number or unique transaction reference
3. Physical address (or national ID, date/place of birth)

**For Beneficiary (recipient):**

1. Full name
2. Account number or wallet address

**Enhanced Due Diligence (for transactions ≥$10,000):**

- Source of funds
- Purpose of transaction
- Relationship to beneficiary
- Occupation/business activity

### **EU MiCA Requirements (Article 77)**

**Additional fields:**

- Originator's date and place of birth (if no address)
- Legal Entity Identifier (LEI) for business customers
- Beneficiary VASP BIC or LEI

**Continuous Monitoring:**

- Flag suspicious patterns (structuring, rapid movement between VASPs)
- Enhanced screening for high-risk jurisdictions

---

## Threshold Rules by Jurisdiction

| Jurisdiction       | Threshold          | Enforcement Status                         |
| ------------------ | ------------------ | ------------------------------------------ |
| **EU (MiCA)**      | €1,000             | Mandatory since Dec 30, 2024               |
| **United States**  | $3,000             | Proposed rule (FinCEN 2023), not yet final |
| **United Kingdom** | £1,000             | Mandatory since Sept 1, 2023               |
| **Switzerland**    | CHF 1,000          | Mandatory since Jan 1, 2023                |
| **Singapore**      | SGD 1,500          | Mandatory since Jan 2, 2024                |
| **Hong Kong**      | HKD 8,000          | Mandatory since June 1, 2023               |
| **Japan**          | ¥100,000 (~$670)   | Mandatory since May 1, 2023                |
| **South Korea**    | ₩1,000,000 (~$750) | Mandatory since March 25, 2023             |
| **Canada**         | CAD 1,000          | Mandatory since June 1, 2021               |

**Key Takeaway:** If you serve customers in multiple jurisdictions, comply with the **lowest threshold** (€1,000 for global compliance).

---

## Technical Implementation: 5 Approaches

### **Option 1: Direct VASP-to-VASP Integration**

**How it works:**

- You build API integrations with each VASP you transact with
- Exchange information via secure API before transfer

**Pros:**

- No third-party fees
- Full control over data security

**Cons:**

- Must integrate with 100+ VASPs individually
- High maintenance burden (API changes, authentication)

**Best for:** Large exchanges with engineering resources

---

### **Option 2: Travel Rule Protocol (TRP)**

**How it works:**

- Open-source protocol developed by Coinbase, Kraken, others
- Uses HTTPS for secure peer-to-peer communication
- Discovery via blockchain address lookup

**Implementation:**

```
1. User initiates withdrawal to external address
2. Your system queries TRP network: "Who owns this address?"
3. Beneficiary VASP responds with name, LEI
4. You present data to user: "You're sending to [Beneficiary VASP]. Confirm?"
5. Exchange originator/beneficiary data via TRP
6. Process transfer on blockchain
```

**Pros:**

- Free and open-source
- Strong privacy (encrypted point-to-point)
- No centralized intermediary

**Cons:**

- Requires both VASPs to implement TRP
- Limited adoption outside major exchanges

**Cost:** Free (self-hosted)

**Learn more:** [trp.network](https://trp.network)

---

### **Option 3: Sygna Bridge**

**How it works:**

- Centralized network with 100+ VASP members
- Sygna Bridge acts as message router
- Includes sanctions screening and risk scoring

**Implementation:**

```
1. User initiates withdrawal
2. Query Sygna Bridge API with destination address
3. Receive beneficiary VASP details
4. Send originator info via Sygna Bridge
5. Beneficiary VASP reviews and approves/rejects
6. Process transfer if approved
```

**Pros:**

- Large network effect (most Asian VASPs use it)
- Built-in compliance checks (sanctions, PEP screening)
- Managed service (less engineering work)

**Cons:**

- Subscription fee ($500-2,000/month depending on volume)
- Centralized (single point of failure)

**Cost:** $6K-24K/year

**Learn more:** [sygna.io](https://sygna.io)

---

### **Option 4: Notabene**

**How it works:**

- SaaS platform with VASP directory and messaging
- Supports TRP, Sygna Bridge, and proprietary protocol
- Includes case management UI for compliance teams

**Implementation:**

```
1. Install Notabene API or use web interface
2. Lookup destination address in Notabene directory
3. Send Travel Rule data via Notabene protocol
4. Compliance team reviews in Notabene dashboard
5. Approve/reject via UI
6. API returns decision to your withdrawal system
```

**Pros:**

- User-friendly dashboard for non-technical compliance teams
- Multi-protocol support (interoperability)
- Includes sanctions screening and audit trail

**Cons:**

- Higher cost than self-hosted solutions
- Requires compliance team training

**Cost:** $12K-60K/year depending on transaction volume

**Learn more:** [notabene.id](https://notabene.id)

---

### **Option 5: Shyft Network**

**How it works:**

- Blockchain-based decentralized protocol
- Uses smart contracts for data exchange
- On-chain attestations for compliance proof

**Implementation:**

```
1. Register your VASP on Shyft Network
2. User initiates withdrawal
3. Query Shyft smart contract for destination VASP
4. Submit originator data to smart contract
5. Beneficiary VASP retrieves from smart contract
6. On-chain record of compliance (immutable audit trail)
```

**Pros:**

- Decentralized (no single point of failure)
- On-chain proof of compliance (useful for regulators)
- Lower fees than centralized solutions

**Cons:**

- Requires blockchain transaction (gas fees)
- Slower than API-based solutions
- Limited adoption

**Cost:** Transaction fees (typically $0.10-1.00 per transfer)

**Learn more:** [shyft.network](https://shyft.network)

---

## Implementation Roadmap: 12-Week Plan

### **Weeks 1-2: Requirements Gathering**

**Legal/Compliance:**

- [ ] Identify all jurisdictions you serve
- [ ] Determine applicable thresholds (use lowest: €1,000)
- [ ] Review local AML rules for additional requirements
- [ ] Appoint Travel Rule compliance owner

**Technical:**

- [ ] Audit current withdrawal flow (where can we inject Travel Rule checks?)
- [ ] Identify all crypto asset types (Bitcoin, Ethereum, stablecoins)
- [ ] Estimate monthly transfer volume ≥€1,000 (sizing for vendor selection)

**Deliverable:** Requirements document + vendor RFP

---

### **Weeks 3-4: Vendor Selection**

**Evaluation Criteria:**

| Criteria                                      | Weight | TRP       | Sygna Bridge | Notabene | Shyft Network |
| --------------------------------------------- | ------ | --------- | ------------ | -------- | ------------- |
| **Network size** (# of VASPs)                 | 30%    | 50+       | 150+         | 200+     | 30+           |
| **API ease of use**                           | 20%    | 4/5       | 3/5          | 5/5      | 2/5           |
| **Cost**                                      | 20%    | Free      | $$           | $$$      | $             |
| **Compliance features** (sanctions screening) | 15%    | No        | Yes          | Yes      | No            |
| **Decentralization**                          | 10%    | Yes       | No           | No       | Yes           |
| **Support SLA**                               | 5%     | Community | 24/7         | 24/7     | Limited       |

**Recommendation:**

- **Budget-conscious + technical team:** TRP (self-hosted)
- **Need large network + compliance tools:** Notabene
- **Asia-focused:** Sygna Bridge
- **Decentralization priority:** Shyft Network

**Tasks:**

- [ ] Demo 3 vendors
- [ ] Request pricing and contract terms
- [ ] Check customer references (ask existing users about uptime, support)

**Deliverable:** Vendor selection + signed contract

---

### **Weeks 5-8: Technical Integration**

**Phase 1: Discovery (Week 5)**

- [ ] Integrate address lookup API
- [ ] Test with known VASP addresses (Coinbase, Kraken)
- [ ] Handle "not found" case (unhosted wallet → enhanced due diligence)

**Phase 2: Data Exchange (Week 6-7)**

- [ ] Build originator data collection form (name, address, DOB)
- [ ] Integrate originator data transmission API
- [ ] Build beneficiary data reception endpoint (for incoming transfers)
- [ ] Add sanctions screening (OFAC, EU, UN lists)

**Phase 3: User Experience (Week 8)**

- [ ] Design withdrawal flow with Travel Rule prompt
- [ ] Show beneficiary VASP name to user before transfer
- [ ] Handle approval/rejection messages from beneficiary VASP
- [ ] Add timeout logic (if beneficiary VASP doesn't respond in 10 min)

**Example UX Flow:**

```
User: "Withdraw 1.5 BTC to address 0x1234..."
System: "This address belongs to Kraken. Please confirm:"
  - Full name: John Doe
  - Address: 123 Main St, San Francisco, CA
  - [Confirm] [Cancel]
User: [Confirm]
System: "Sending Travel Rule data to Kraken... ✓ Approved"
System: "Transfer initiated. Est. confirmation in 10 minutes."
```

**Deliverable:** Functional Travel Rule integration in staging environment

---

### **Weeks 9-10: Testing & QA**

**Test Cases:**

1. **Happy Path: VASP-to-VASP transfer ≥€1,000**
   - Expected: Travel Rule data exchanged, transfer approved

2. **Below Threshold: Transfer €999**
   - Expected: No Travel Rule required, transfer proceeds

3. **Unhosted Wallet: Withdrawal to MetaMask**
   - Expected: Collect beneficiary info from user, no VASP lookup

4. **Rejection: Beneficiary VASP rejects due to incomplete data**
   - Expected: Show error to user, ask for additional info

5. **Timeout: Beneficiary VASP doesn't respond**
   - Expected: Retry 3x, then manual review by compliance team

6. **Sanctions Hit: Originator is on OFAC list**
   - Expected: Block transfer, flag for compliance review

7. **Multi-asset: Transfer ETH, USDT, and DAI together**
   - Expected: Single Travel Rule message covers all assets

**UAT with Partner VASPs:**

- [ ] Coordinate with 3-5 partner VASPs for live testing
- [ ] Exchange test transfers in sandbox environment
- [ ] Confirm data appears correctly in their systems

**Deliverable:** All test cases passed, UAT sign-off from partners

---

### **Weeks 11-12: Launch & Monitoring**

**Week 11: Soft Launch**

- [ ] Enable Travel Rule for 10% of users (A/B test)
- [ ] Monitor error rates, rejection rates, user complaints
- [ ] Fix bugs discovered in production

**Week 12: Full Launch**

- [ ] Enable for 100% of users
- [ ] Publish help center article: "What is the Travel Rule?"
- [ ] Train customer support on Travel Rule inquiries
- [ ] Set up monitoring dashboard (% compliant transfers, avg response time)

**Post-Launch:**

- [ ] Weekly review of Travel Rule metrics (first month)
- [ ] Quarterly audit of data quality (5% sample)
- [ ] Annual penetration test of Travel Rule API security

**Deliverable:** Travel Rule live in production, compliance achieved

---

## Compliance Checklist

### **Pre-Transfer (User Initiates Withdrawal)**

- [ ] Check if transfer amount ≥€1,000 (or applicable threshold)
- [ ] Verify customer KYC is complete and up-to-date
- [ ] Collect originator information (name, address, DOB if no address)
- [ ] Query destination address: Is it a VASP or unhosted wallet?

### **VASP-to-VASP Transfer**

- [ ] Lookup beneficiary VASP details (name, LEI, jurisdiction)
- [ ] Transmit originator data to beneficiary VASP via Travel Rule protocol
- [ ] Receive beneficiary data from beneficiary VASP
- [ ] Screen both originator and beneficiary against sanctions lists (OFAC, EU, UN)
- [ ] Screen against PEP (Politically Exposed Persons) database
- [ ] Flag if either party is high-risk (jurisdiction, previous SAR)
- [ ] Wait for beneficiary VASP approval (timeout: 10 minutes)
- [ ] If approved: Process transfer on blockchain
- [ ] If rejected: Notify user and refund

### **VASP-to-Unhosted Wallet Transfer**

- [ ] Collect beneficiary name and address from user (self-declaration)
- [ ] Apply enhanced due diligence if amount >€10,000:
  - Source of funds
  - Purpose of transaction
  - Relationship to beneficiary
- [ ] Screen beneficiary wallet address against:
  - Sanctions lists (Chainalysis, Elliptic)
  - Known darknet markets
  - Mixing services
  - Ransomware addresses
- [ ] Document risk assessment decision
- [ ] If high-risk: Escalate to compliance officer for manual review
- [ ] If approved: Process transfer

### **Post-Transfer (Record Keeping)**

- [ ] Store all Travel Rule data for 5 years minimum (7 years for EU)
- [ ] Include in record:
  - Originator and beneficiary data
  - Transaction amount and asset type
  - Blockchain transaction hash
  - Travel Rule protocol message log
  - Approval/rejection decision and timestamp
  - Risk screening results
- [ ] Ensure records are encrypted at rest (AES-256)
- [ ] Ensure records are retrievable for regulator audits within 24 hours

---

## Handling Edge Cases

### **Edge Case 1: Beneficiary VASP Not in Network**

**Scenario:** User withdraws to an address belonging to a small VASP not registered with your Travel Rule provider.

**Solution:**

- Attempt email contact (many VASPs list compliance email on website)
- If no response within 24 hours, apply enhanced due diligence:
  - Collect beneficiary details from user
  - Screen destination address for risk
  - Document attempt to contact beneficiary VASP
- Regulators accept "reasonable efforts" to comply

---

### **Edge Case 2: Multi-Hop Transfers**

**Scenario:** User sends crypto from your exchange → Intermediate VASP → Final destination.

**Solution:**

- Include "preceding intermediary VASP" field in Travel Rule message
- Each VASP in chain must forward Travel Rule data to next hop
- Final VASP retains full chain of custody info

---

### **Edge Case 3: DeFi Protocol as Intermediary**

**Scenario:** User withdraws from your exchange → Uniswap → Beneficiary VASP.

**Solution:**

- Treat DeFi protocol as unhosted wallet (no Travel Rule exchange with DeFi)
- Document that transfer went through DeFi protocol
- If you have visibility into final destination (on-chain tracing), collect that data
- Some regulators prohibit routing through DeFi to circumvent Travel Rule (monitor guidance)

---

### **Edge Case 4: Lightning Network Transfers**

**Scenario:** User withdraws Bitcoin via Lightning Network (off-chain).

**Solution:**

- Travel Rule still applies (FATF guidance: layer 2 = same as layer 1)
- Lightning node operator at destination is the "beneficiary VASP"
- Challenge: Lightning routes are private (can't always identify destination node)
- Best practice: Only allow Lightning withdrawals to known custodial Lightning wallets (e.g., Wallet of Satoshi) where you can exchange Travel Rule data

---

### **Edge Case 5: NFT Transfers**

**Scenario:** User transfers NFT worth €2,000 to external wallet.

**Solution:**

- Travel Rule applies to NFTs if they meet "crypto-asset" definition under MiCA
- Valuation: Use floor price from marketplace (OpenSea) at time of transfer
- If ≥€1,000, apply same Travel Rule process as fungible tokens

---

## Common Mistakes to Avoid

### ❌ **Mistake 1: Only implementing for Bitcoin**

- **Wrong:** "We'll start with Bitcoin and add other assets later"
- **Right:** Implement for all assets from day one (Ethereum, stablecoins, etc.)
- Regulators expect comprehensive compliance, not piecemeal

### ❌ **Mistake 2: Skipping unhosted wallet screening**

- **Wrong:** "Travel Rule doesn't apply to unhosted wallets, so we don't need to collect data"
- **Right:** MiCA Article 77 requires collecting beneficiary info even for unhosted wallets
- Must apply enhanced due diligence and screen for sanctions/risk

### ❌ **Mistake 3: Trusting user-provided beneficiary data**

- **Wrong:** User says "I'm sending to my friend John Doe" → Process transfer
- **Right:** Verify beneficiary info via Travel Rule protocol OR apply enhanced due diligence
- If user provides false info, you're liable for non-compliance

### ❌ **Mistake 4: No fallback for network downtime**

- **Wrong:** Travel Rule provider API is down → Block all withdrawals
- **Right:** Implement manual compliance review process as backup
- Document fallback procedures for regulator audits

### ❌ **Mistake 5: Poor user communication**

- **Wrong:** User sees "Transfer rejected" with no explanation
- **Right:** Explain: "Beneficiary VASP rejected this transfer due to incomplete compliance data. Please contact [email] for assistance."
- Good UX reduces support burden and user frustration

---

## Travel Rule + MiCA: EU-Specific Requirements

### **MiCA Article 77: Transfers of Crypto-Assets**

**Key Provisions:**

1. **Threshold:** €1,000 (no exceptions)
2. **Data Fields:** Must include LEI for legal entities
3. **Unhosted Wallets:** Collect beneficiary name and address even if unhosted
4. **Enhanced Due Diligence:** Required for transfers >€10,000 to unhosted wallets
5. **Record Keeping:** 7 years (vs. 5 years under FATF)
6. **Verification:** Must verify originator info (not just collect)

**Enhanced Due Diligence for Unhosted Wallets >€10,000:**

- Source of wealth (not just source of funds)
- Purpose of ownership of unhosted wallet
- Assess ML/TF risk of unhosted wallet use

**Implication:** EU rules are stricter than FATF baseline. If you comply with MiCA, you exceed FATF requirements.

---

### **Comparison: FATF vs. MiCA**

| Requirement          | FATF (Baseline)                | MiCA (EU)                      |
| -------------------- | ------------------------------ | ------------------------------ |
| **Threshold**        | $1,000/€1,000                  | €1,000 (no discretion)         |
| **Unhosted wallets** | "Risk-based approach" (varies) | Mandatory collection ≥€1,000   |
| **EDD threshold**    | Varies by jurisdiction         | €10,000 to unhosted wallet     |
| **LEI requirement**  | Not specified                  | Mandatory for legal entities   |
| **Record retention** | 5 years minimum                | 7 years                        |
| **Verification**     | "Reasonable measures"          | Must verify (not just collect) |

**Best Practice:** Comply with MiCA even if serving non-EU customers (future-proofs for global expansion).

---

## Vendor Comparison: Feature Matrix

| Feature                 | TRP                          | Sygna Bridge | Notabene                | Shyft Network         | CipherTrace               | Chainalysis               |
| ----------------------- | ---------------------------- | ------------ | ----------------------- | --------------------- | ------------------------- | ------------------------- |
| **Network size**        | 50+                          | 150+         | 200+                    | 30+                   | 100+                      | 150+                      |
| **Protocol**            | Open-source                  | Proprietary  | Multi-protocol          | Blockchain            | Proprietary               | Proprietary               |
| **Sanctions screening** | No                           | Yes          | Yes                     | No                    | Yes                       | Yes                       |
| **PEP screening**       | No                           | Yes          | Yes                     | No                    | Yes                       | Yes                       |
| **Risk scoring**        | No                           | Yes          | Yes                     | No                    | Yes                       | Yes                       |
| **Case management UI**  | No                           | Yes          | Yes                     | No                    | Yes                       | Yes                       |
| **API-first**           | Yes                          | Yes          | Yes                     | Yes                   | Yes                       | Yes                       |
| **Self-hosted option**  | Yes                          | No           | No                      | No                    | No                        | No                        |
| **Annual cost**         | Free                         | $6-24K       | $12-60K                 | $1-5K                 | $50-100K+                 | $50-100K+                 |
| **Best for**            | Tech-savvy, budget-conscious | Asia-focused | Full-service compliance | Decentralization fans | Enterprise with AML needs | Enterprise with AML needs |

**Note:** CipherTrace and Chainalysis offer Travel Rule as part of larger AML platforms (not standalone).

---

## Penalties for Non-Compliance

### **Real-World Enforcement Examples**

**Case 1: Binance (2023)**

- **Violation:** Failed to implement Travel Rule for US customers
- **Penalty:** $4.3B settlement with DOJ/FinCEN (includes other AML violations)
- **Lesson:** Travel Rule is not optional; regulators will enforce aggressively

**Case 2: BitMEX (2021)**

- **Violation:** No KYC/Travel Rule compliance for years
- **Penalty:** $100M fine + criminal charges for executives
- **Lesson:** "Crypto is unregulated" defense doesn't work anymore

**Case 3: Anonymous Exchange (EU, 2024)**

- **Violation:** Operated without MiCA authorization, no Travel Rule
- **Penalty:** Domain seized, criminal investigation ongoing
- **Lesson:** EU regulators coordinate with law enforcement

---

### **Typical Penalties**

| Violation                         | EU (MiCA)                 | US (FinCEN)         | UK (FCA)           |
| --------------------------------- | ------------------------- | ------------------- | ------------------ |
| **No Travel Rule implementation** | €5M or 1% annual turnover | $1M+ per violation  | £500K+             |
| **Inadequate record keeping**     | €1M or 0.5% turnover      | $250K per violation | £100K              |
| **Failure to screen sanctions**   | €10M or 2% turnover       | $10M+               | £1M+               |
| **Systemic non-compliance**       | License revocation        | Criminal charges    | License revocation |

**Criminal Liability:** In egregious cases (knowingly facilitating money laundering), executives face prison time (up to 10 years in EU/US).

---

## How Halogate Automates Travel Rule Compliance

### **1. Multi-Protocol Integration**

- Single API supports TRP, Sygna Bridge, Notabene, Shyft Network
- Switch providers without re-coding
- Fallback to manual review if protocol is down

### **2. Intelligent Address Screening**

- Automatically determine if address belongs to VASP or unhosted wallet
- Integrate with Chainalysis for sanctions/risk screening
- Flag high-risk addresses for manual review

### **3. Workflow Automation**

- User initiates withdrawal → Halogate checks threshold → Collects originator data → Transmits to beneficiary VASP → Receives approval → Triggers blockchain transfer
- No manual steps (except edge cases)

### **4. Compliance Dashboard**

- Real-time metrics: % Travel Rule compliant transfers, avg approval time, rejection reasons
- Audit trail for all data exchanges
- Export reports for NCA audits

### **5. Record Retention**

- Encrypted storage of all Travel Rule messages
- 7-year retention (MiCA compliant)
- Search/filter by date, counterparty, asset, amount

**Result:** Clients achieve Travel Rule compliance in **4-6 weeks** (vs. 3+ months custom build)

[**Book a Demo →**](https://halogate.io/demo)

---

## FAQs

**Q: What if the beneficiary VASP doesn't respond to Travel Rule message?**
A: Industry best practice is 10-minute timeout. If no response, escalate to manual compliance review and attempt email contact. Document efforts for regulators.

**Q: Do I need Travel Rule for internal transfers (user A → user B on same platform)?**
A: No. Travel Rule only applies to VASP-to-VASP or VASP-to-unhosted wallet. Internal transfers are already fully visible to you.

**Q: What if user sends to wrong address and wants to reverse?**
A: Blockchain transfers are irreversible. Travel Rule doesn't change that. Good UX should confirm destination before transfer.

**Q: Can I batch multiple Travel Rule messages?**
A: Depends on protocol. Sygna Bridge and Notabene support batching. TRP requires individual messages. Check with your provider.

**Q: How do I handle transfers between my own hot wallet and cold wallet?**
A: These are internal transfers (same VASP), so Travel Rule doesn't apply. But document that both addresses belong to you for audit trail.

**Q: What if my Travel Rule provider shuts down?**
A: This is why multi-protocol support is important. Have backup provider pre-configured. Regulators expect business continuity planning.

---

## Next Steps

### **This Week**

1. Calculate monthly transfer volume ≥€1,000 (sizing)
2. Identify current withdrawal flow (where to inject Travel Rule)
3. Download Travel Rule implementation checklist (above)

### **This Month**

1. Issue RFP to 3 Travel Rule vendors
2. Demo each solution with your engineering/compliance teams
3. Select vendor and sign contract

### **This Quarter**

1. Complete technical integration (8 weeks)
2. UAT with partner VASPs (2 weeks)
3. Launch Travel Rule in production

**Need a detailed implementation plan?** Halogate's Travel Rule Assessment provides custom technical architecture and vendor recommendations.

[**Start Free Assessment →**](https://halogate.io/travel-rule-assessment)

---

## Additional Resources

- **FATF Guidance:** [FATF Recommendation 16 (Updated June 2023)](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Guidance-rba-virtual-assets-2021.html)
- **MiCA Article 77:** [EUR-Lex Regulation 2023/1114](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114)
- **Travel Rule Protocol Spec:** [TRP GitHub](https://github.com/coinbase/travel-rule-protocol)
- **Halogate Travel Rule Hub:** [halogate.io/resources/travel-rule](https://halogate.io/resources/travel-rule)

---

**Published by Halogate**
_Compliance automation for crypto companies_
[Website](https://halogate.io) | [Book Demo](https://halogate.io/demo) | [LinkedIn](https://linkedin.com/company/halogate)

**Disclaimer:** This guide is for informational purposes only and does not constitute legal advice. Consult with qualified legal counsel and compliance professionals for your specific situation.
