# Multi-Stakeholder Framework for Blockchain Customers

**Version**: 1.0  
**Last Updated**: February 5, 2026  
**Purpose**: Internal guide for understanding and engaging blockchain customer stakeholder landscape

---

## Why Blockchain Customers Are Different

Traditional compliance customers (banks, healthcare, SaaS) have established stakeholder structures. Blockchain customers often don't. This creates unique challenges:

| Traditional Customer            | Blockchain Customer                              |
| ------------------------------- | ------------------------------------------------ |
| Clear org chart                 | Flat structures, DAOs, pseudonymous contributors |
| Established compliance function | Compliance may not exist or be one person        |
| In-house legal                  | Often relies entirely on external counsel        |
| Mature audit relationship       | May have never been audited                      |
| IT/Security team                | "Technology" might mean 3 smart contract devs    |
| Board governance                | May have token holders, not shareholders         |

**The implication**: We often need to help blockchain customers BUILD the stakeholder framework, not just work within an existing one.

---

## The Blockchain Stakeholder Landscape

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  BLOCKCHAIN CUSTOMER STAKEHOLDER MAP                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  INTERNAL STAKEHOLDERS                     EXTERNAL STAKEHOLDERS            │
│  ─────────────────────────                 ─────────────────────            │
│                                                                             │
│  ┌─────────────────┐                       ┌─────────────────┐              │
│  │ FOUNDERS/       │                       │ LEGAL COUNSEL   │              │
│  │ EXECUTIVE       │◀─────────────────────▶│ (External)      │              │
│  │                 │                       │                 │              │
│  │ Decision-making │                       │ Classification, │              │
│  │ Accountability  │                       │ representation  │              │
│  └────────┬────────┘                       └────────┬────────┘              │
│           │                                         │                       │
│           ▼                                         │                       │
│  ┌─────────────────┐                                │                       │
│  │ COMPLIANCE/     │◀───────────────────────────────┘                       │
│  │ OPERATIONS      │                                                        │
│  │                 │                       ┌─────────────────┐              │
│  │ If exists:      │◀─────────────────────▶│ AUDITORS        │              │
│  │ Policy, process │                       │ (External)      │              │
│  └────────┬────────┘                       │                 │              │
│           │                                │ SOC 2, smart    │              │
│           │                                │ contract audits │              │
│           ▼                                └────────┬────────┘              │
│  ┌─────────────────┐                                │                       │
│  │ TECHNOLOGY/     │◀───────────────────────────────┘                       │
│  │ ENGINEERING     │                                                        │
│  │                 │                       ┌─────────────────┐              │
│  │ Smart contracts,│                       │ REGULATORS      │              │
│  │ infrastructure  │                       │                 │              │
│  └────────┬────────┘                       │ SEC, NCAs,      │              │
│           │                                │ state agencies  │              │
│           │                                └─────────────────┘              │
│           ▼                                                                 │
│  ┌─────────────────┐                       ┌─────────────────┐              │
│  │ DAO/COMMUNITY   │                       │ INVESTORS/      │              │
│  │ GOVERNANCE      │                       │ TOKEN HOLDERS   │              │
│  │                 │                       │                 │              │
│  │ Unique to       │                       │ May have        │              │
│  │ blockchain      │                       │ governance      │              │
│  │                 │                       │ rights          │              │
│  └─────────────────┘                       └─────────────────┘              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Stakeholder Deep Dives

### 1. Founders/Executive Team

**Who they are in blockchain context**:

- Often technical founders (former devs, not business/compliance background)
- May have limited corporate governance experience
- Personal liability exposure often not understood
- Decision-making may be informal/undocumented

**What we need from them**:

- Commitment to compliance as priority (not afterthought)
- Budget allocation for compliance program
- Authority to make binding decisions
- Willingness to document governance

**Common gaps we encounter**:

| Gap                               | Risk                                      | Our Response                                    |
| --------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| No formal decision-making process | Can't prove governance for regulators     | Help establish documented governance            |
| Personal liability not understood | Directors may face individual enforcement | Educate on D&O exposure                         |
| "We're decentralized" mindset     | But they're not (yet)                     | Reality check on current vs. aspirational state |
| Underfunded compliance            | Can't sustain program                     | ROI discussion + phased approach                |

**Key questions to ask in discovery**:

- Who can make binding decisions for the entity?
- Is there a board? How often does it meet?
- Are decisions documented (minutes, resolutions)?
- Do founders understand personal liability exposure?
- What's the budget for compliance (ongoing, not just one-time)?

---

### 2. Legal Counsel (External)

**Who they are in blockchain context**:

- Almost always external (few blockchain companies have in-house counsel)
- May or may not specialize in blockchain/crypto
- Often fragmented (securities lawyer, privacy lawyer, regulatory lawyer)
- Sometimes based in crypto-friendly jurisdictions (not where regulators are)

**What we need from them**:

- Howey/token classification analysis
- Regulatory strategy and representation
- Sign-off on legal determinations (DSAR denials, breach notifications)
- Opinion letters for defensibility

**Common gaps we encounter**:

| Gap                                                | Risk                            | Our Response                             |
| -------------------------------------------------- | ------------------------------- | ---------------------------------------- |
| Generalist counsel, not crypto specialist          | Miss blockchain-specific issues | Suggest specialized co-counsel if needed |
| Counsel in one jurisdiction, operations in another | Wrong regulatory advice         | Map jurisdictional exposure              |
| No written opinion on classification               | Can't defend classification     | Request formal memo                      |
| Fragmented counsel (3 firms, no coordination)      | Gaps and conflicts              | Suggest lead counsel model               |

**How we work with external counsel**:

- We provide evidence packages, they provide legal judgment
- We prepare materials, they review and sign
- We flag issues, they determine legal response
- **Never**: We give legal opinions, we file with regulators, we represent the client

**Key questions to ask in discovery**:

- Who is your legal counsel? Do they specialize in crypto?
- Is there a written token classification opinion?
- Who handles privacy/GDPR matters?
- Who would represent you before SEC/NCAs?

---

### 3. Compliance/Operations

**Who they are in blockchain context**:

- Often doesn't exist as a separate function
- May be founder wearing another hat
- May be a single person doing compliance + legal + ops
- Rarely has traditional compliance background (CISA, CIPP, etc.)

**What we need from them**:

- Day-to-day policy implementation
- Training coordination
- Monitoring and escalation
- Evidence collection and organization

**Common gaps we encounter**:

| Gap                               | Risk                               | Our Response                                    |
| --------------------------------- | ---------------------------------- | ----------------------------------------------- |
| No dedicated compliance person    | Policies don't get implemented     | Halogate automation fills gap                   |
| Compliance = founder side project | Compliance deprioritized when busy | Push for dedicated resource or outsourced model |
| No compliance training            | Teams don't know what to do/avoid  | Provide training templates + track completion   |
| No monitoring                     | Drift goes undetected              | Automated monitoring through platform           |

**When compliance function doesn't exist**:

Halogate can partially fill this gap through:

- Automated policy deployment and acknowledgment tracking
- Automated monitoring for communications (keywords, patterns)
- DSAR workflow automation (they just review/approve)
- Breach detection and response orchestration

But we cannot replace:

- Human judgment on escalations
- Relationship with external counsel
- Regulatory relationship management
- Strategic compliance decisions

**Key questions to ask in discovery**:

- Is there a dedicated compliance person? What % of their time?
- Who implements policies after legal drafts them?
- Who would respond to a regulator inquiry tomorrow?
- How do you track compliance training?

---

### 4. Technology/Engineering

**Who they are in blockchain context**:

- Often the strongest function in the company
- May be distributed/remote team
- Smart contract developers may not think about compliance
- Security focus may be narrow (smart contract audits, not organizational security)

**What we need from them**:

- Smart contract architecture documentation
- Access to systems for evidence collection
- Implementation of compliance controls in code
- Decentralization metrics and proof

**Common gaps we encounter**:

| Gap                                               | Risk                                | Our Response                  |
| ------------------------------------------------- | ----------------------------------- | ----------------------------- |
| Smart contracts audited, but org security ignored | Phishing, key management failures   | Expand security scope         |
| No documentation of architecture                  | Can't prove decentralization claims | Help document current state   |
| Dev team doesn't think about compliance           | Build things that create problems   | Compliance-by-design training |
| No key management procedures                      | Critical vulnerability              | Key management assessment     |

**Technical evidence we need from them**:

| Evidence Type                | Purpose                            |
| ---------------------------- | ---------------------------------- |
| Smart contract source code   | Verify claims about functionality  |
| Deployment history           | Prove when contracts were deployed |
| Admin key access records     | Who can make changes               |
| Governance mechanism docs    | Prove decentralization             |
| Treasury management controls | Common enterprise analysis         |
| Upgrade/pause mechanisms     | Centralization indicators          |

**Key questions to ask in discovery**:

- Are smart contracts audited? By whom? When?
- Who holds admin/upgrade keys?
- Is there a multi-sig? What's the threshold?
- Can contracts be paused or upgraded? By whom?
- How do you document architecture decisions?

---

### 5. Audit (External)

**Who they are in blockchain context**:

- May have never had a traditional audit
- Smart contract audits ≠ organizational audits
- May not understand difference between Type I and Type II
- Often no relationship with Big 4 or traditional auditors

**What we need from them**:

- Independent verification of our evidence
- SOC 2 / ISO 27001 attestation if applicable
- Smart contract audit reports
- Reserve attestations (stablecoins)

**Common gaps we encounter**:

| Gap                                     | Risk                                         | Our Response                        |
| --------------------------------------- | -------------------------------------------- | ----------------------------------- |
| No org audit, only smart contract audit | False confidence                             | Explain difference, recommend SOC 2 |
| No audit relationship                   | Can't get attestation when needed            | Help select auditor                 |
| Auditor not familiar with crypto        | Audit takes forever, findings miss the point | Recommend crypto-familiar auditors  |
| Audit prep is chaotic                   | Failed or qualified opinion                  | Halogate evidence package           |

**Audit types blockchain customers need**:

| Audit Type           | When Needed                              | What It Covers                  |
| -------------------- | ---------------------------------------- | ------------------------------- |
| Smart contract audit | Before mainnet deployment                | Code security, logic bugs       |
| SOC 2 Type II        | Enterprise sales, regulatory requirement | Org security controls over time |
| Reserve attestation  | Stablecoins, lending protocols           | Proof of backing assets         |
| Penetration test     | Annually, before major releases          | Infrastructure security         |
| Privacy audit        | GDPR, before regulated market entry      | Data protection practices       |

**Key questions to ask in discovery**:

- Have you had a SOC 2 or ISO 27001 audit?
- Who are your smart contract auditors?
- For stablecoins: Do you have reserve attestations?
- Do you have an auditor relationship for when regulators ask?

---

### 6. DAO/Community Governance (Blockchain-Unique)

**Who they are**:

- Token holders with governance rights
- May include anon/pseudonymous participants
- Decisions made through on-chain voting
- May conflict with traditional corporate governance

**Why this matters for compliance**:

- "Sufficient decentralization" depends on real governance
- DAO votes create evidence (on-chain, immutable)
- Community communications create evidence (Discord, forums)
- Governance failures = centralization evidence

**What we need from them**:

- Governance mechanism documentation
- Voting history and participation metrics
- Clear delineation between DAO decisions and team decisions
- Communications guidelines for community managers

**Common gaps we encounter**:

| Gap                                             | Risk                                    | Our Response                         |
| ----------------------------------------------- | --------------------------------------- | ------------------------------------ |
| DAO is marketing, not real governance           | Decentralization claim fails            | Assess actual vs. claimed governance |
| Community managers make unauthorized statements | Create securities law evidence          | Training + monitoring                |
| No separation between team and DAO              | Confuses corporate vs. token governance | Help delineate                       |
| Governance not documented                       | Can't prove to regulators               | Document governance history          |

**Key questions to ask in discovery**:

- Is there a DAO? What does it actually control?
- What decisions require token holder vote?
- What decisions does the team make unilaterally?
- Who manages Discord/Telegram? What are they allowed to say?

---

### 7. Investors/Token Holders

**Who they are**:

- May be VCs with board seats
- May be token holders with no formal rights
- May be users who are also holders
- May have conflicting interests (price vs. compliance)

**Why this matters for compliance**:

- VC investors may push for aggressive timelines
- Token holder expectations create profit expectation evidence
- Investor communications create evidence
- Some investors may have compliance expertise (or opinions)

**What we need from them (via customer)**:

- Understanding of investor expectations
- Investor communications review (if they create evidence)
- Support for compliance investment

**Common gaps we encounter**:

| Gap                                                   | Risk                        | Our Response                          |
| ----------------------------------------------------- | --------------------------- | ------------------------------------- |
| VCs pushing to launch before compliance ready         | Launch creates bad evidence | Executive-level conversation on risk  |
| Investor updates create profit expectation evidence   | Howey prong 3               | Review investor comms                 |
| Token holders demanding features that create problems | Community pressure          | Help customer communicate constraints |

---

## Working with Fragmented Stakeholder Landscape

### Scenario: Typical Blockchain Customer

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  REALISTIC BLOCKCHAIN CUSTOMER STRUCTURE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  2 Founders (CEO/CTO)                                                       │
│  ├── Make all decisions                                                     │
│  ├── CEO handles "business" (including compliance, legal, ops, marketing)   │
│  └── CTO handles "tech" (including security, infrastructure, smart contract)│
│                                                                             │
│  External Counsel (1 firm)                                                  │
│  ├── General corporate                                                      │
│  ├── May not specialize in crypto                                          │
│  └── Responds when asked, doesn't proactively advise                       │
│                                                                             │
│  Smart Contract Auditor (on retainer)                                       │
│  └── Audits code, nothing else                                             │
│                                                                             │
│  5-10 Engineers (distributed)                                               │
│  ├── Build product                                                          │
│  ├── No compliance awareness                                                │
│  └── Security = "we use a hardware wallet"                                 │
│                                                                             │
│  Community Manager (1 person)                                               │
│  ├── Runs Discord, Twitter, Telegram                                       │
│  ├── No guidelines on what to say                                          │
│  └── Frequently creates problematic statements                             │
│                                                                             │
│  NO: Dedicated compliance, internal audit, security team, documented       │
│      governance, board, formal policies                                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### How We Fill Gaps

| Gap                      | Halogate Solution                                |
| ------------------------ | ------------------------------------------------ |
| No compliance function   | Automation replaces manual compliance work       |
| No policies              | Template library with guided customization       |
| No monitoring            | Automated monitoring for communications, systems |
| No evidence organization | Centralized evidence vault with indexing         |
| No audit prep            | Audit package generation                         |
| No training program      | Training module + completion tracking            |
| Fragmented counsel       | Single evidence package for all counsel          |

### What We Cannot Fill (Must Exist Externally)

| Function                  | Why We Can't Replace                       |
| ------------------------- | ------------------------------------------ |
| Executive decision-making | Someone must be accountable                |
| Legal judgment            | We're not lawyers; classification is legal |
| Regulator representation  | Only lawyers can file/represent            |
| Board governance          | Corporate requirement                      |
| DAO governance            | On-chain, community-driven                 |

---

## Engagement Model by Customer Maturity

### Tier 1: Early-Stage (Pre-Product, <10 people)

**Typical stakeholder state**:

- Founders only, no other functions
- Maybe one external counsel
- No policies, no processes

**Our approach**:

- Work directly with founders
- Build foundational compliance program
- Introduce to specialized counsel if needed
- Keep it lightweight—minimum viable compliance

**Deliverables**:

- Token classification memo (with counsel)
- Core policies (5-7 essentials)
- Communications guidelines
- Halogate platform setup

### Tier 2: Growth-Stage (Post-Product, 10-50 people)

**Typical stakeholder state**:

- Founders + some executives (COO, CFO)
- External counsel relationship
- Maybe 1 person doing "compliance"
- Smart contract audits happening

**Our approach**:

- Establish Regulatory Oversight Committee
- Help hire or outsource compliance function
- Integrate with their tech stack
- Prepare for first real audit

**Deliverables**:

- Full compliance program (20+ policies)
- Halogate platform fully deployed
- Audit readiness package
- Training program

### Tier 3: Scaling (50+ people, regulatory engagement)

**Typical stakeholder state**:

- Formal executive team
- In-house counsel or strong external relationship
- Dedicated compliance function
- SOC 2 / ISO in progress
- Active regulator dialogue

**Our approach**:

- Integrate with existing compliance program
- Evidence automation and anchoring
- Regulator-ready packaging
- Ongoing monitoring and maintenance

**Deliverables**:

- Full evidence automation
- Cryptographic anchoring
- Regulator submission packages
- Continuous compliance monitoring

---

## Stakeholder Communication Templates

### Initial Outreach (Founder/CEO)

> "We help blockchain companies prepare defensible compliance programs before engaging regulators. Unlike traditional compliance consultants, we focus on cryptographic proof—evidence that can't be questioned. We work alongside your legal counsel, not instead of them."

### Positioning with External Counsel

> "We're the compliance technology platform. We automate evidence collection, generate audit packages, and create cryptographic proof of compliance. We need your legal judgment for classification, representation, and legal determinations. Here's what we've prepared for your review..."

### Positioning with Auditors

> "We've prepared an evidence package with every control mapped to supporting evidence. Each evidence item is hashed and blockchain-anchored so you can verify authenticity independently. Here's how to access the auditor portal..."

---

## Red Flags in Stakeholder Discovery

| Red Flag                                                               | What It Means                             | How to Handle                |
| ---------------------------------------------------------------------- | ----------------------------------------- | ---------------------------- |
| "We don't need compliance, we're decentralized"                        | Denial, likely not actually decentralized | Reality check conversation   |
| "Our lawyer says we're fine" but no written opinion                    | Opinion may not exist or be narrow        | Request written memo         |
| Founders can't explain who makes decisions                             | Governance gap                            | Help establish governance    |
| "Compliance is handled by [junior person with no authority]"           | Compliance theater                        | Escalate to founders         |
| External counsel in crypto-haven, operations in regulated jurisdiction | Wrong legal advice                        | Flag jurisdictional mismatch |
| No one knows who holds the keys                                        | Critical security gap                     | Key management assessment    |
| Community manager is "the face of the company"                         | Massive evidence risk                     | Immediate training needed    |

---

## Summary: Blockchain Customer Framework

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  BLOCKCHAIN CUSTOMER SUCCESS FACTORS                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  MUST EXIST (we can't replace):                                            │
│  ✓ Executive accountability (someone owns decisions)                       │
│  ✓ Legal counsel (for classification, representation)                      │
│  ✓ Technology ownership (someone can answer architecture questions)        │
│                                                                             │
│  WE CAN AUGMENT:                                                            │
│  ○ Compliance function (automation fills gaps)                              │
│  ○ Audit readiness (evidence packages)                                      │
│  ○ Monitoring (automated surveillance)                                      │
│  ○ Training (content + tracking)                                            │
│                                                                             │
│  WE PROVIDE:                                                                │
│  → Evidence collection and organization                                     │
│  → Cryptographic proof and anchoring                                        │
│  → Regulator-ready packaging                                                │
│  → Compliance automation                                                    │
│                                                                             │
│  SUCCESS = Coordinated stakeholders + Halogate technology + Legal judgment │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

_This is our internal framework for understanding and serving blockchain customers. Traditional customers have these functions established; blockchain customers often need help building them._
