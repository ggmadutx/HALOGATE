# Layer 5: When the Stack Travels but the Business Model Cannot

**A US-centric analysis of EU↔US regulatory fragmentation — why governance patterns port across borders but licensing pathways, enforcement asymmetries, and supervisory expectations do not.**

Published: February 2026
Read time: 35 minutes
Developed in collaboration with Antonio A. Batalla (Structures for Complexity)

---

## Abstract

There is a growing assumption among US-based digital asset companies that a mature compliance stack — automated controls, blockchain-anchored evidence, SOC 2 certification — provides a transferable foundation for European market entry. This assumption is partially correct and dangerously incomplete.

This paper decomposes compliance architecture into five layers and demonstrates that while Layers 1-3 (technical controls, evidence systems, governance patterns) are genuinely portable across jurisdictions, Layer 5 — the legal perimeter — is not. Layer 5 encompasses licensing regimes, supervisory relationships, enforcement philosophies, and market access conditions that vary fundamentally between the US and the EU and resist automation.

Drawing on the regulatory divergence between MiCA's harmonized CASP licensing framework and America's fragmented multi-agency approach, we examine four common misperceptions held by US firms approaching European markets, quantify the cost of Layer 5 market entry (EUR 350K-1.3M in Year 1), and provide a six-point framework for building bilateral compliance architectures that acknowledge jurisdictional reality without abandoning the efficiency gains of a portable compliance stack.

**Methodology:** This analysis synthesizes primary regulatory sources (MiCA, DORA, OCC Interpretive Letters, SEC enforcement actions), practitioner experience from US-to-EU market entry projects, and the structural complexity framework developed by Antonio A. Batalla. Cost estimates are derived from publicly available advisory fee schedules and reported authorization costs across multiple EU member states. All regulatory references are current as of February 2026.

---

## Table of Contents

1. [The Portability Illusion](#10-the-portability-illusion)
2. [Five Layers of Compliance Architecture](#20-five-layers-of-compliance-architecture)
3. [Layer 5: The Legal Perimeter](#30-layer-5-the-legal-perimeter)
4. [Licensing Pathways: Two Continents, Two Philosophies](#40-licensing-pathways-two-continents-two-philosophies)
5. [Supervisory Fragmentation: Who Watches the Watchdog?](#50-supervisory-fragmentation-who-watches-the-watchdog)
6. [Enforcement Asymmetries: The Direction of Travel Matters](#60-enforcement-asymmetries-the-direction-of-travel-matters)
7. [The US-to-EU Misperception](#70-the-us-to-eu-misperception)
8. [Market Access vs. Market Presence](#80-market-access-vs-market-presence)
9. [What Travels and What Doesn't](#90-what-travels-and-what-doesnt)
10. [The Layer-5 Decision Tree](#100-the-layer-5-decision-tree)
11. [Building for Jurisdictional Reality](#110-building-for-jurisdictional-reality)

---

## 1.0 The Portability Illusion

There is a persistent belief in American Web3 circles that compliance is a technical problem with a technical solution. Build the right governance stack, implement the right evidence system, automate the right controls, and you can deploy anywhere. The architecture is sound. The tooling is portable. The logic is universal.

This belief is half right, and the half that is wrong can destroy a company.

The governance patterns that underpin modern compliance programs — risk assessments, control frameworks, evidence chains, audit trails — are genuinely portable. A SOC 2 Type II evidence package generated in Delaware translates structurally to an ISO 27001 control set reviewed in Frankfurt. An immutable audit log anchored on Ethereum Sepolia carries the same cryptographic guarantees whether it's examined by the SEC or ESMA. The technical layer of compliance has achieved a degree of universality that would have been unthinkable a decade ago.

> **The Core Thesis:** _"A stack can travel; a business model may not."_
>
> Governance patterns and evidence systems are portable across jurisdictions. But market access is constrained by licensing pathways, local supervisory expectations, and enforcement asymmetries that no amount of technical excellence can abstract away.

But business models are not technical artifacts. A business model is a set of assumptions about who you can serve, what you can offer, how you can earn revenue, and under what conditions a regulator will allow you to continue operating. Those assumptions are jurisdiction-specific, and they diverge sharply between the United States and the European Union in ways that compliance automation cannot reconcile.

This paper examines that divergence from a US-centric viewpoint. It is written for American founders, compliance officers, and investors who are either building for European markets or watching European regulatory frameworks — particularly MiCA, DORA, and the evolving CASP licensing regime — and asking whether their existing compliance infrastructure gives them a head start. The answer is nuanced, and the nuance matters.

---

## 2.0 Five Layers of Compliance Architecture

To understand where portability breaks down, it helps to decompose the compliance stack into five distinct layers. Each layer has different portability characteristics, and the failure to distinguish between them is the source of most transatlantic compliance miscalculations.

| Layer       | Name                | Description                                                                                           | Portability            |
| ----------- | ------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------- |
| **Layer 1** | Technical Controls  | Encryption, access management, logging, monitoring, vulnerability scanning                            | **Portable**           |
| **Layer 2** | Evidence Systems    | Audit trails, blockchain-anchored evidence, cryptographic proof chains, tamper-proof logs             | **Portable**           |
| **Layer 3** | Governance Patterns | Risk assessment frameworks, control mapping, policy libraries, training programs                      | **Portable**           |
| **Layer 4** | Regulatory Mapping  | Framework-specific control alignment (SOC 2 → ISO 27001, CCPA → GDPR), obligation registers           | **Partially Portable** |
| **Layer 5** | Legal Perimeter     | Licensing requirements, supervisory relationships, enforcement expectations, market access conditions | **Non-Portable**       |

Layers 1 through 3 travel well. A well-architected compliance platform can generate evidence, enforce controls, and implement governance patterns that satisfy auditors in any jurisdiction. Layer 4 requires translation but not reinvention — the structural similarity between SOC 2 Trust Service Criteria and ISO 27001 Annex A controls means that mapping exercises are conceptually straightforward. But "straightforward" is not "simple": the real work at Layer 4 is labour-intensive in evidence production, control ownership assignment, and audit-ready traceability. The mapping is not hard to understand; it is hard to operationalize with the rigour that auditors require.

Layer 5 is where everything changes. The legal perimeter is not a technical problem. It is a political, institutional, and cultural problem, and it resists automation in ways that American technologists systematically underestimate.

---

## 3.0 Layer 5: The Legal Perimeter

The legal perimeter is where jurisdiction meets commerce. It determines not what you must do to be compliant, but whether you are permitted to operate at all. In the United States, the legal perimeter for digital asset businesses is defined by a patchwork of federal and state regulators — the SEC, CFTC, FinCEN, OCC, state money transmitter licensing authorities, and increasingly, state-specific digital asset frameworks like New York's BitLicense. In the European Union, MiCA creates a single, harmonized licensing framework administered by national competent authorities (NCAs) under ESMA coordination.

These two systems share almost no structural DNA. They were designed by different institutions, under different legal traditions, in response to different market failures, and they produce radically different compliance obligations — not at the control level, but at the market access level.

**US Legal Perimeter:**

- No unified federal crypto licensing regime
- SEC/CFTC jurisdictional overlap unresolved
- State-by-state MTL requirements (50+ jurisdictions)
- GENIUS Act pending — stablecoin framework in flux
- OCC trust charter pathway available for crypto-native firms

**EU Legal Perimeter:**

- MiCA: single harmonized CASP licensing regime
- Passporting rights across 27 member states + EEA
- DORA mandates operational resilience for CASPs
- NCA interpretation variance (gold-plating risk)
- EU data residency expectations and transfer constraints complicate cross-border operations

The structural difference is not a matter of regulatory maturity or political will. It is a consequence of institutional design. The EU builds frameworks first and enforces them later. The US enforces first — often through litigation — and builds frameworks retrospectively. A US-based firm looking at Europe sees clarity where it is accustomed to ambiguity. A European firm looking at the US sees chaos where it expects order. Both perceptions are accurate, and both are incomplete.

---

## 4.0 Licensing Pathways: Two Continents, Two Philosophies

For a US-based digital asset company contemplating European market entry, the licensing question is existential. Under MiCA, offering crypto-asset services to EU customers without a CASP license — or the transitional authorization granted by a national regulator — is unlawful. There is no equivalent of the SEC's enforcement-first, license-later approach. You either have authorization or you do not serve the market.

### Licensing Pathway Comparison

| Dimension                   | United States                                  | European Union                         |
| --------------------------- | ---------------------------------------------- | -------------------------------------- |
| **Primary regime**          | Patchwork (SEC, CFTC, state MTLs)              | MiCA (harmonized, ESMA-coordinated)    |
| **License scope**           | Activity-specific, state-by-state              | Service-class based, single passport   |
| **Timeline**                | 6-24 months (per state); uncertain federally   | 3-12 months (NCA dependent)            |
| **Capital requirements**    | Variable; bonding requirements differ by state | EUR 50K-150K depending on CASP class   |
| **Governance requirements** | Implicit (enforcement-derived standards)       | Explicit (MiCA Art. 68, DORA Art. 5-6) |
| **Cross-border access**     | No passporting; per-state authorization        | Full EEA passporting from single NCA   |

The practical implication is stark. A US firm with a comprehensive compliance program — SOC 2 Type II certified, blockchain-anchored evidence, automated control monitoring — still cannot offer services in Europe without MiCA authorization. The compliance stack earns you nothing at the border. It may accelerate your NCA application (good evidence systems are a competitive advantage in the authorization process), but it does not substitute for it.

Conversely, a MiCA-licensed CASP looking at the US market faces the opposite problem: a single European license gives you nothing in America. You need FinCEN MSB registration, state-by-state money transmitter licensing (or an OCC trust charter, if your model supports it), and potentially SEC or CFTC registration depending on what assets you handle. The compliance burden doesn't compound; it multiplies.

---

## 5.0 Supervisory Fragmentation: Who Watches the Watchdog?

Both the US and the EU suffer from supervisory fragmentation, but the shape of that fragmentation is different in ways that matter for compliance architecture.

### US Supervisory Fragmentation

In the US, fragmentation is **horizontal**: multiple federal agencies with overlapping mandates compete for jurisdiction over the same activities.

| Agency               | Focus                     | Current Status         |
| -------------------- | ------------------------- | ---------------------- |
| **SEC**              | Securities (Howey Test)   | Active enforcement     |
| **CFTC**             | Commodities & derivatives | Active enforcement     |
| **FinCEN**           | AML/BSA compliance        | Active rulemaking      |
| **OCC**              | National bank charters    | Trust charter pathway  |
| **FDIC**             | Deposit insurance         | Crypto caution letters |
| **State regulators** | MTLs, BitLicense          | 50+ jurisdictions      |

### EU Supervisory Fragmentation

In the EU, fragmentation is **vertical**: a harmonized framework exists at the EU level, but implementation and enforcement are delegated to 27+ national competent authorities with varying capacity, appetite, and interpretation.

- **Gold-plating risk:** NCAs may impose requirements beyond MiCA minimums (BaFin's historically conservative approach, AMF's focus on consumer protection)
- **Interpretation variance:** The same MiCA article may be read differently in Lithuania vs. France vs. Germany
- **Capacity asymmetry:** Some NCAs have deep fintech expertise; others are processing their first CASP applications
- **Passporting mitigates:** Once licensed by any NCA, services extend across all 27 member states

For the US compliance professional, the key insight is this: the EU's vertical fragmentation is more predictable than the US's horizontal fragmentation, but it is not more simple. You are trading jurisdictional ambiguity for institutional ambiguity. The question shifts from "which regulator has authority?" to "how will this particular regulator interpret its authority?"

---

## 6.0 Enforcement Asymmetries: The Direction of Travel Matters

Antonio A. Batalla's original observation — that "when travelling direction and sense means different things" — captures a critical asymmetry that most transatlantic compliance analysis misses. The regulatory experience of moving from the US to the EU is qualitatively different from moving from the EU to the US, even when the same regulations apply.

### US → EU: From Ambiguity to Structure

A US firm entering the EU encounters **more regulatory clarity but higher upfront compliance cost**. MiCA tells you exactly what you need: governance structure (Art. 68), capital requirements (Art. 67), prudential safeguards, conduct-of-business rules, and white paper disclosure obligations. DORA adds ICT risk management, third-party oversight, and incident reporting. The rules are written down. The question is not "what must I do?" but "can I afford to do it?"

- Clear authorization pathway with defined requirements
- Existing US compliance evidence accelerates NCA applications
- EU data residency expectations and transfer constraints may require EU infrastructure
- No shortcut — MiCA license required regardless of US credentials

### EU → US: From Structure to Ambiguity

A European firm entering the US encounters **less regulatory clarity but more existential risk**. There is no single application to file, no harmonized framework to follow. Instead, you face simultaneous exposure to the SEC (is your token a security?), the CFTC (is it a commodity?), FinCEN (are you a money services business?), and 50+ state regulators (do you need a money transmitter license in each state?). The answer to "what must I do?" is often "it depends on which regulator acts first."

- No single federal license — multi-agency registration required
- Enforcement risk from SEC/CFTC even while operating in good faith
- State MTL process: 12-24 months, $500K-$2M in legal and bonding costs
- SAB 121 implications for custodial services

The directional asymmetry has a practical consequence: US firms tend to _overestimate_ the difficulty of EU market entry (because they project US ambiguity onto EU structures) while _underestimating_ the operational cost (because they assume their existing compliance stack covers more than it does). European firms tend to _underestimate_ the difficulty of US market entry (because they expect structural clarity that doesn't exist) while _overestimating_ the value of their existing authorization (because a MiCA license carries no weight with US regulators).

---

## 7.0 The US-to-EU Misperception

Antonio A. Batalla's specific framing — that "the US-to-EU misperception deserves its own starting statement" — identifies a cognitive bias that deserves systematic examination. American firms approaching European markets carry several assumptions that are wrong in specific, predictable ways.

### Misperception #1: "Our SOC 2 Gets Us Halfway There"

SOC 2 Type II certification demonstrates mature controls, but MiCA authorization requires governance structures, capital adequacy, prudential safeguards, and conduct-of-business rules that SOC 2 does not address. A SOC 2 report is evidence of operational maturity, not a substitute for regulatory authorization. It may improve your NCA application's credibility, but it does not reduce the scope of what you must demonstrate.

### Misperception #2: "MiCA Is Just Another Compliance Framework"

MiCA is not a compliance framework. It is a licensing regime. The distinction matters. A compliance framework (SOC 2, ISO 27001, NIST CSF) tells you what controls to implement. A licensing regime tells you whether you may operate. You can fail a SOC 2 audit and continue operating (with reputational consequences). You cannot operate without MiCA authorization — with sanctions risk and, in some Member States, potential criminal exposure. The risk calculus is categorically different.

### Misperception #3: "The EU Is One Market"

Passporting rights mean a single CASP license provides legal access to all 27 member states. But legal access is not market access. Consumer expectations, language requirements, local banking relationships, fiat on/off-ramp infrastructure, and cultural norms around financial services vary enormously between, say, Germany and Portugal. The legal perimeter is unified. The commercial perimeter is not.

### Misperception #4: "Enforcement Is Lighter in Europe"

The perception that EU regulators are less aggressive than the SEC is an artifact of timing, not temperament. MiCA enforcement is ramping up in 2025-2026 as transitional periods expire. NCAs in France (AMF), Germany (BaFin), and the Netherlands (AFM) have deep supervisory experience from traditional financial services. GDPR enforcement alone — with fines reaching 4% of global turnover — demonstrates that European regulators have both the mandate and the appetite for aggressive action. The gentleness is gone.

These misperceptions are not merely academic. They lead to material business failures: US firms that budget for compliance tooling but not for MiCA authorization costs, firms that assume their US legal entity can serve European customers remotely without an EU-based licensed subsidiary, and firms that treat EU data protection as an afterthought rather than a foundational constraint on their European operating model.

---

## 8.0 Market Access vs. Market Presence

The distinction between market access and market presence is where Layer 5 most visibly constrains business model portability. Market access is a legal question: may you offer services to customers in a jurisdiction? Market presence is a commercial question: can you acquire and retain customers profitably?

### The Market Access Stack (for US Firms Entering the EU)

| Step | Component                      | Description                                                                                                     | Estimated Cost               | Timeline    |
| ---- | ------------------------------ | --------------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- |
| 1    | **EU Legal Entity**            | Establish a subsidiary or branch in an EU/EEA member state                                                      | EUR 15K-50K setup + ongoing  | 1-3 months  |
| 2    | **NCA Selection**              | Choose home member state NCA for MiCA authorization — jurisdiction shopping is real and strategic               | Advisory EUR 30K-100K        | 1-2 months  |
| 3    | **CASP Authorization**         | File MiCA authorization application with governance, capital, prudential, and conduct-of-business documentation | EUR 100K-500K (legal + prep) | 3-12 months |
| 4    | **Operational Infrastructure** | EU-based data processing (GDPR), local banking relationships, fiat on/off-ramp partners                         | EUR 50K-200K annual          | 2-6 months  |
| 5    | **DORA Compliance**            | ICT risk management framework, third-party oversight, incident reporting capabilities                           | EUR 50K-150K implementation  | 3-6 months  |
| 6    | **Ongoing Supervision**        | Periodic reporting, NCA inspections, annual fitness-and-propriety assessments                                   | EUR 100K-300K annual         | Continuous  |

> **Total estimated cost for EU market entry: EUR 350K - 1.3M in Year 1, excluding personnel.** This is the price of Layer 5 — and no compliance platform can reduce it to zero.

### Cost Range Methodology Note

The EUR 350K-1.3M range reflects four primary cost drivers that vary by CASP profile:

| Cost Driver              | Low End                          | High End                                             |
| ------------------------ | -------------------------------- | ---------------------------------------------------- |
| **Service class**        | Non-custody (exchange, advisory) | Custody services (higher capital, governance burden) |
| **EU entity status**     | Existing EU subsidiary or branch | Greenfield EU entity formation required              |
| **Infrastructure model** | Cloud-native, outsourced ops     | On-premises, in-house compliance team                |
| **Banking & on-ramp**    | Partner/white-label fiat rails   | Direct banking relationships, own on-ramp            |

Market presence requires additional investment that compliance tooling cannot automate: local language support, EU-based customer service, relationships with European banking partners, integration with SEPA payment infrastructure, and — critically — an understanding of European consumer expectations around data privacy that goes beyond GDPR technical compliance. European consumers are culturally predisposed to view data protection as a fundamental right, not a regulatory obligation. That distinction shapes product design, marketing, and customer relationships in ways that American firms consistently underestimate.

---

## 9.0 What Travels and What Doesn't

The practical question for any US-based firm is: given the non-portability of Layer 5, what value does a mature compliance stack actually provide when entering European markets? The answer is: significant but bounded.

### What Travels

- **Evidence architecture:** Blockchain-anchored audit trails, cryptographic proof chains, tamper-proof logs — these carry universal evidentiary weight
- **Control frameworks:** SOC 2 controls map structurally to ISO 27001 Annex A — the translation is conceptually straightforward, though operationally labour-intensive
- **Risk assessment methodologies:** Quantitative and qualitative risk frameworks are jurisdiction-agnostic
- **Governance patterns:** Policy hierarchies, approval workflows, access reviews, training programs
- **Technical security controls:** Encryption, IAM, SIEM, vulnerability management, penetration testing
- **Operational maturity signals:** Auditor confidence, due diligence packages, institutional readiness

### What Doesn't Travel

- **Licensing status:** US registrations, state MTLs, SEC no-action letters carry zero weight with EU NCAs
- **Regulatory relationships:** Your relationship with the OCC does not translate to BaFin or AMF
- **Legal entity structure:** Delaware LLCs cannot hold MiCA authorizations — EU-based entity required
- **Data architecture assumptions:** US data handling practices may conflict with EU data residency expectations and cross-border transfer constraints
- **Consumer protection models:** US caveat-emptor assumptions conflict with EU consumer protection mandates
- **Revenue model assumptions:** Fee structures, marketing practices, and product bundling rules differ materially

### The Competitive Advantage of Portable Compliance

While Layer 5 cannot be automated, firms with mature Layers 1-3 enter the MiCA authorization process with a material advantage. NCAs evaluate applicants on governance maturity, operational resilience, and evidence quality. A firm that can produce blockchain-anchored compliance evidence, demonstrate automated control monitoring, and present a complete audit trail with cryptographic integrity verification is objectively stronger than a firm with manual spreadsheet-based compliance. The stack doesn't eliminate the licensing hurdle, but it lowers the bar to clear it — and it dramatically reduces the ongoing cost of supervisory compliance once authorized.

---

## 10.0 The Layer-5 Decision Tree

The analysis above can be distilled into a practical decision sequence. For US firms evaluating EU market entry, these six questions determine your Layer-5 exposure — and each "yes" increases both the cost and complexity of your market access path.

### Layer-5 Readiness Assessment

**Q1: Do you serve — or intend to serve — EU/EEA-resident persons?**
MiCA authorization required. Proceed to Q2. If no: Layer 5 EU exposure is minimal. Monitor reverse-solicitation rules.

**Q2: Which CASP services will you offer? (custody vs. execution/exchange vs. advisory)**
Custody triggers highest capital requirements (EUR 125K-150K) and governance burden. Non-custody services have lower thresholds.

**Q3: Will you operate under your own CASP license, or via a partner/white-label arrangement?**
Own license: full NCA application, EU entity, governance structure. Partner/white-label: faster entry, lower control, dependency risk.

**Q4: Do you already have an EU legal entity with appropriate governance?**
Existing entity reduces setup cost by EUR 15K-50K and timeline by 1-3 months. Governance structure may still need MiCA-specific adaptation.

**Q5: Is your third-party/outsourcing model compatible with EU supervisory expectations?**
DORA Art. 28-30 imposes strict ICT third-party oversight. US cloud providers must meet EU contractual and data processing requirements.

**Q6: Do you have a banking/on-ramp plan for EU fiat operations?**
EU banking relationships are independently difficult for crypto firms. Plan 3-6 months for banking partner acquisition. Consider EMI partnerships.

> If you answered "yes" to Q1: you have Layer-5 exposure. Questions 2-6 determine the magnitude of your market entry investment and the optimal licensing pathway. This decision tree does not replace legal counsel — but it ensures you ask the right questions before engaging one.

---

## 11.0 Building for Jurisdictional Reality

The thesis of this paper — that a stack can travel but a business model may not — is not an argument against transatlantic expansion. It is an argument for doing it with accurate expectations.

### Recommendations for US Firms Approaching EU Markets

**1. Separate your compliance stack from your market entry strategy.** Your platform, evidence systems, and governance patterns are assets. Your market entry is a separate capital expenditure that requires legal counsel, local partners, and regulatory advisory — not more software.

**2. Budget for Layer 5 explicitly.** EUR 350K-1.3M in Year 1 for EU market entry is a reasonable planning assumption. This is not a compliance cost — it is a market access cost. Your CFO needs to understand the distinction.

**3. Choose your home NCA strategically.** Lithuania, Ireland, and France have emerged as preferred CASP authorization jurisdictions for different reasons (speed, English-language processing, fintech-friendly culture). The choice of NCA shapes your regulatory experience for years.

**4. Build for GDPR from the architecture level.** EU data residency and cross-border transfer constraints are not feature flags. If your current architecture assumes US-based data processing, you need EU infrastructure before you need an NCA application. Meeting EU data protection expectations is a prerequisite to MiCA authorization, not a parallel workstream.

**5. Treat DORA as a competitive advantage, not a burden.** US firms with mature operational resilience practices (BCP, DR, incident response) are already close to DORA compliance. Formalizing these practices under DORA's framework creates a governance asset that European competitors — many of whom are still building these capabilities — cannot easily replicate.

**6. Plan for bilateral compliance, not sequential compliance.** If you intend to serve both US and EU markets, build your compliance architecture for dual-jurisdiction operation from inception. Retrofitting is 3-5x more expensive than designing for it.

---

## Conclusion

Layer 5 — the legal perimeter — is the layer that compliance platforms cannot automate and technology cannot abstract. It is where governance meets geography, where evidence meets enforcement, and where the portability of your technical stack confronts the non-portability of your business model.

The firms that will succeed in transatlantic digital asset markets are those that invest equally in Layers 1-3 (technical controls, evidence systems, governance patterns) and Layer 5 (legal entity structure, regulatory authorization, supervisory relationships). The stack gives you speed. Layer 5 gives you permission. You need both.

_A stack can travel. A business model must be rebuilt. The companies that understand this distinction will define the next decade of transatlantic digital asset markets. The companies that don't will learn it the expensive way._

---

## Acknowledgment

This paper was inspired by a conversation with **Antonio A. Batalla** (Structures for Complexity), whose observation that "the US-to-EU misperception deserves its own post with this starting statement: when travelling, direction and sense means different things" crystallized the directional asymmetry at the heart of transatlantic regulatory analysis. His work on structural complexity in regulatory systems informed the five-layer decomposition presented here.

---

## Citations

1. Regulation (EU) 2023/1114 — Markets in Crypto-Assets (MiCA). Full text: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114

2. OCC Interpretive Letter 1174 — Authority of National Banks to Provide Cryptocurrency Custody Services (2020). https://www.occ.gov/topics/charters-and-licensing/interpretations-and-actions/2020/int1170.pdf

3. OCC Interpretive Letters 1184, 1186, 1188 — Stablecoin and Blockchain Payment Activities. https://www.occ.gov/news-issuances/news-releases/2021/nr-occ-2021-2.html

4. SEC v. W.J. Howey Co., 328 U.S. 293 (1946). Supreme Court decision establishing the four-prong investment contract test. https://supreme.justia.com/cases/federal/us/328/293/

5. GENIUS Act — Guiding and Establishing National Innovation for U.S. Stablecoins (2025-2026). https://www.congress.gov/bill/119th-congress/senate-bill/394

6. Regulation (EU) 2022/2554 — Digital Operational Resilience Act (DORA). https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554

7. SEC Staff Accounting Bulletin No. 121 (SAB 121). https://www.sec.gov/oca/staff-accounting-bulletin-121

8. ESMA Guidelines on MiCA Implementation (2024). https://www.esma.europa.eu/policy-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica

9. FinCEN Notice of Proposed Rulemaking — Digital Asset Financial Institutions (2025). https://www.fincen.gov/news/news-releases

10. IOSCO Policy Recommendations for Crypto and Digital Asset Markets (2023). https://www.iosco.org/library/pubdocs/pdf/IOSCOPD747.pdf

11. New York BitLicense — 23 NYCRR Part 200. https://www.dfs.ny.gov/virtual_currency_businesses

12. Basel Committee — Prudential Treatment of Cryptoasset Exposures (2022). https://www.bis.org/bcbs/publ/d545.htm

13. Antonio A. Batalla, "Structures for Complexity" — The US-to-EU Misperception (2026). https://www.linkedin.com/in/antonio-a-batalla

14. European Banking Authority (EBA) — Guidelines on MiCA Prudential Requirements for CASPs. https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/crypto-assets

15. SEC Commissioner Hester Peirce — "Token Safe Harbor Proposal 2.0" (2021). https://www.sec.gov/news/speech/peirce-statement-token-safe-harbor-proposal-2.0

---

_Halogate | Dallas, Texas | halogate.io_

_Geoffrey Madu Jr., Founder & CEO_
