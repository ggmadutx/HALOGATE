/**
 * Training Center Seed Data
 *
 * Comprehensive training courses for blockchain/crypto compliance
 * Covers GDPR, MiCA, DORA, DPO training, incident response, and more
 */

import { db } from "../db";
import { trainingModules, trainingQuestions } from "@shared/schema";
import { nanoid } from "nanoid";
import { logger } from "../logger";

interface QuizOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

interface TrainingModuleData {
  id: string;
  title: string;
  description: string;
  content: string;
  duration: number;
  order: number;
  isRequired: boolean;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  certificationAvailable: boolean;
  questions: QuizQuestion[];
}

interface TrainingCourse {
  title: string;
  description: string;
  category: string;
  difficultyLevel: "beginner" | "intermediate" | "advanced";
  durationMinutes: number;
  certificationAvailable: boolean;
  isRequired: boolean;
  modules: TrainingModuleData[];
}

const trainingCourses: TrainingCourse[] = [
  // ============================================
  // Course 1: GDPR Fundamentals
  // ============================================
  {
    title: "GDPR Fundamentals",
    description:
      "Master the essential principles of the General Data Protection Regulation including data subject rights, lawful bases for processing, and cross-border data transfers.",
    category: "Privacy Regulations",
    difficultyLevel: "beginner",
    durationMinutes: 90,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `gdpr-fundamentals-${nanoid(8)}`,
        title: "GDPR Principles & Scope",
        description:
          "Understanding the core principles of data protection and GDPR territorial scope",
        content: `# GDPR Principles & Scope

## Introduction to GDPR
The General Data Protection Regulation (GDPR) is the European Union's comprehensive data protection framework that came into effect on May 25, 2018.

## Key Principles (Article 5)
1. **Lawfulness, Fairness & Transparency** - Processing must have a legal basis and be transparent to data subjects
2. **Purpose Limitation** - Data collected for specified, explicit, legitimate purposes only
3. **Data Minimization** - Collect only what is necessary
4. **Accuracy** - Keep data accurate and up to date
5. **Storage Limitation** - Retain only as long as necessary
6. **Integrity & Confidentiality** - Ensure appropriate security
7. **Accountability** - Controller must demonstrate compliance

## Territorial Scope (Article 3)
GDPR applies to:
- Organizations established in the EU
- Organizations outside EU that offer goods/services to EU residents
- Organizations that monitor behavior of EU residents

## Blockchain Considerations
For blockchain companies, GDPR creates unique challenges around immutability versus the right to erasure, requiring innovative solutions like crypto-shredding.`,
        duration: 25,
        order: 1,
        isRequired: true,
        category: "Privacy Regulations",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question:
              "Which of the following is NOT one of the seven key principles of GDPR under Article 5?",
            options: [
              { id: "a", text: "Purpose Limitation" },
              { id: "b", text: "Data Minimization" },
              { id: "c", text: "Profit Maximization" },
              { id: "d", text: "Accountability" },
            ],
            correctOptionId: "c",
            explanation:
              "Profit Maximization is not a GDPR principle. The seven principles are: Lawfulness/Fairness/Transparency, Purpose Limitation, Data Minimization, Accuracy, Storage Limitation, Integrity/Confidentiality, and Accountability.",
          },
          {
            question: "When did GDPR come into effect?",
            options: [
              { id: "a", text: "January 1, 2016" },
              { id: "b", text: "May 25, 2018" },
              { id: "c", text: "December 31, 2019" },
              { id: "d", text: "March 15, 2020" },
            ],
            correctOptionId: "b",
            explanation:
              "GDPR came into effect on May 25, 2018, after a two-year transition period following its adoption in April 2016.",
          },
          {
            question: "GDPR applies to organizations outside the EU if they:",
            options: [
              { id: "a", text: "Have more than 250 employees" },
              { id: "b", text: "Process data of any person worldwide" },
              { id: "c", text: "Offer goods/services to EU residents or monitor their behavior" },
              { id: "d", text: "Have any EU citizen as an employee" },
            ],
            correctOptionId: "c",
            explanation:
              "Under Article 3 (Territorial Scope), GDPR applies to non-EU organizations that offer goods/services to EU residents or monitor their behavior.",
          },
        ],
      },
      {
        id: `gdpr-rights-${nanoid(8)}`,
        title: "Data Subject Rights",
        description: "Comprehensive overview of the eight data subject rights under GDPR",
        content: `# Data Subject Rights Under GDPR

## The Eight Fundamental Rights

### 1. Right to be Informed (Articles 13-14)
Data subjects must be provided with clear information about how their data is processed.

### 2. Right of Access (Article 15)
Individuals can request confirmation of whether their data is being processed and obtain a copy.

### 3. Right to Rectification (Article 16)
Data subjects can have inaccurate personal data corrected or completed.

### 4. Right to Erasure (Article 17)
Also known as the "right to be forgotten" - individuals can request deletion of their data under certain circumstances.

### 5. Right to Restrict Processing (Article 18)
Data subjects can limit how an organization uses their data.

### 6. Right to Data Portability (Article 20)
Individuals can obtain and reuse their personal data across different services.

### 7. Right to Object (Article 21)
Data subjects can object to processing based on legitimate interests or direct marketing.

### 8. Rights Related to Automated Decision-Making (Article 22)
Protection against decisions made solely by automated means, including profiling.

## Response Timelines
Controllers must respond to DSAR requests within **30 days** (extendable by 60 days for complex requests).`,
        duration: 30,
        order: 2,
        isRequired: true,
        category: "Privacy Regulations",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question:
              "How long does an organization have to respond to a Data Subject Access Request (DSAR)?",
            options: [
              { id: "a", text: "7 days" },
              { id: "b", text: "14 days" },
              { id: "c", text: "30 days" },
              { id: "d", text: "90 days" },
            ],
            correctOptionId: "c",
            explanation:
              "Organizations must respond to DSARs within 30 days. This can be extended by an additional 60 days for complex requests, but the data subject must be informed of the extension within the first 30 days.",
          },
          {
            question: "Which right is also known as the 'right to be forgotten'?",
            options: [
              { id: "a", text: "Right to Access" },
              { id: "b", text: "Right to Erasure" },
              { id: "c", text: "Right to Portability" },
              { id: "d", text: "Right to Rectification" },
            ],
            correctOptionId: "b",
            explanation:
              "The Right to Erasure (Article 17) is commonly referred to as the 'right to be forgotten', allowing individuals to request deletion of their personal data under certain circumstances.",
          },
          {
            question: "The Right to Data Portability allows individuals to:",
            options: [
              { id: "a", text: "Delete all their data permanently" },
              { id: "b", text: "Prevent any processing of their data" },
              { id: "c", text: "Obtain and reuse their data across different services" },
              { id: "d", text: "Correct inaccurate information" },
            ],
            correctOptionId: "c",
            explanation:
              "The Right to Data Portability (Article 20) enables individuals to receive their personal data in a structured, commonly used format and transfer it to another controller.",
          },
        ],
      },
      {
        id: `gdpr-legal-basis-${nanoid(8)}`,
        title: "Lawful Bases for Processing",
        description: "Understanding the six lawful bases for processing personal data",
        content: `# Lawful Bases for Processing (Article 6)

## The Six Lawful Bases

### 1. Consent
- Must be freely given, specific, informed, and unambiguous
- Can be withdrawn at any time
- For blockchain: Consider how to implement consent withdrawal mechanisms

### 2. Contract
- Processing necessary for contract performance
- Common for customer transactions and service delivery

### 3. Legal Obligation
- Processing required to comply with law
- Examples: AML/KYC requirements, tax reporting

### 4. Vital Interests
- Necessary to protect someone's life
- Rarely applicable in typical business contexts

### 5. Public Task
- Processing necessary for official authority or public interest
- Mainly for public bodies

### 6. Legitimate Interests
- Balancing test required: legitimate interest vs. individual's rights
- Most flexible but requires documentation
- Common for fraud prevention, security measures

## Special Category Data (Article 9)
Additional protections for sensitive data including:
- Racial or ethnic origin
- Political opinions
- Religious beliefs
- Genetic/biometric data
- Health data
- Sexual orientation`,
        duration: 35,
        order: 3,
        isRequired: true,
        category: "Privacy Regulations",
        difficulty: "beginner",
        certificationAvailable: true,
        questions: [
          {
            question: "How many lawful bases for processing does GDPR Article 6 define?",
            options: [
              { id: "a", text: "4" },
              { id: "b", text: "5" },
              { id: "c", text: "6" },
              { id: "d", text: "8" },
            ],
            correctOptionId: "c",
            explanation:
              "GDPR Article 6 defines six lawful bases for processing: Consent, Contract, Legal Obligation, Vital Interests, Public Task, and Legitimate Interests.",
          },
          {
            question:
              "Which lawful basis requires a balancing test between the controller's interests and the individual's rights?",
            options: [
              { id: "a", text: "Consent" },
              { id: "b", text: "Contract" },
              { id: "c", text: "Legal Obligation" },
              { id: "d", text: "Legitimate Interests" },
            ],
            correctOptionId: "d",
            explanation:
              "Legitimate Interests requires a Legitimate Interest Assessment (LIA) that balances the controller's interests against the individual's rights and freedoms.",
          },
          {
            question: "What is a key requirement for consent to be valid under GDPR?",
            options: [
              { id: "a", text: "It must be obtained through a phone call" },
              { id: "b", text: "It must be freely given, specific, informed, and unambiguous" },
              { id: "c", text: "It must be obtained from a legal representative" },
              { id: "d", text: "It cannot be withdrawn once given" },
            ],
            correctOptionId: "b",
            explanation:
              "Under GDPR, consent must be freely given, specific, informed, and unambiguous. It must also be as easy to withdraw as it was to give.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 2: MiCA Compliance Training
  // ============================================
  {
    title: "MiCA Compliance Training",
    description:
      "Comprehensive training on the Markets in Crypto-Assets Regulation covering licensing requirements, operational standards, and consumer protection measures for crypto asset service providers.",
    category: "Crypto Regulations",
    difficultyLevel: "intermediate",
    durationMinutes: 120,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `mica-overview-${nanoid(8)}`,
        title: "MiCA Regulatory Framework Overview",
        description: "Introduction to MiCA scope, objectives, and key provisions",
        content: `# MiCA Regulatory Framework Overview

## What is MiCA?
The Markets in Crypto-Assets Regulation (MiCA) is the EU's comprehensive regulatory framework for crypto-assets, adopted in 2023 with full application from December 30, 2024.

## Key Objectives
1. **Consumer Protection** - Safeguard investors and retail users
2. **Market Integrity** - Prevent market manipulation and insider trading
3. **Financial Stability** - Mitigate systemic risks from crypto-assets
4. **Innovation** - Provide regulatory clarity while fostering innovation

## Scope of MiCA
MiCA applies to:
- Crypto-Asset Service Providers (CASPs)
- Issuers of crypto-assets
- Asset-Referenced Tokens (ARTs) and E-Money Tokens (EMTs)

## Excluded from MiCA
- NFTs that are truly unique (unless fractional)
- DeFi protocols without centralized intermediary
- CBDCs
- Securities already regulated under MiFID II

## Key Timelines
- June 30, 2024: ARTs and EMTs provisions apply
- December 30, 2024: Full application for all CASPs`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Crypto Regulations",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "When did MiCA become fully applicable to all Crypto-Asset Service Providers (CASPs)?",
            options: [
              { id: "a", text: "January 1, 2024" },
              { id: "b", text: "June 30, 2024" },
              { id: "c", text: "December 30, 2024" },
              { id: "d", text: "March 15, 2025" },
            ],
            correctOptionId: "c",
            explanation:
              "MiCA became fully applicable to all CASPs on December 30, 2024. Earlier provisions for ARTs and EMTs came into effect on June 30, 2024.",
          },
          {
            question: "Which of the following is NOT covered by MiCA?",
            options: [
              { id: "a", text: "Crypto-Asset Service Providers" },
              { id: "b", text: "Asset-Referenced Tokens" },
              { id: "c", text: "Truly unique NFTs" },
              { id: "d", text: "E-Money Tokens" },
            ],
            correctOptionId: "c",
            explanation:
              "Truly unique NFTs are excluded from MiCA's scope. However, fractional NFTs or NFTs issued in large series may fall under MiCA regulation.",
          },
          {
            question: "What is one of MiCA's primary objectives?",
            options: [
              { id: "a", text: "Eliminating all crypto-asset trading in the EU" },
              { id: "b", text: "Consumer protection and market integrity" },
              { id: "c", text: "Replacing traditional banking with crypto" },
              { id: "d", text: "Mandating Bitcoin as legal tender" },
            ],
            correctOptionId: "b",
            explanation:
              "MiCA's key objectives include consumer protection, market integrity, financial stability, and fostering innovation with regulatory clarity.",
          },
        ],
      },
      {
        id: `mica-casp-${nanoid(8)}`,
        title: "CASP Licensing & Requirements",
        description: "Understanding authorization requirements for Crypto-Asset Service Providers",
        content: `# CASP Licensing & Requirements

## What is a CASP?
A Crypto-Asset Service Provider (CASP) is any entity that provides crypto-asset services on a professional basis.

## CASP Services Under MiCA
1. Custody and administration of crypto-assets
2. Operation of a trading platform
3. Exchange of crypto-assets for funds/other crypto-assets
4. Execution of orders on behalf of clients
5. Placing of crypto-assets
6. Reception and transmission of orders
7. Providing advice on crypto-assets
8. Portfolio management of crypto-assets
9. Transfer services for crypto-assets

## Authorization Requirements
- Legal entity established in the EU
- Minimum capital requirements (varies by service type)
- Fit and proper management
- Robust governance arrangements
- Business continuity plans
- ICT security measures
- Complaint handling procedures

## Capital Requirements (Examples)
- Custody services: €125,000
- Trading platforms: €150,000
- Exchange services: €150,000

## Passporting Rights
Authorized CASPs can operate across all EU member states with a single license.`,
        duration: 35,
        order: 2,
        isRequired: true,
        category: "Crypto Regulations",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "What is the minimum capital requirement for a CASP operating a trading platform under MiCA?",
            options: [
              { id: "a", text: "€50,000" },
              { id: "b", text: "€100,000" },
              { id: "c", text: "€150,000" },
              { id: "d", text: "€500,000" },
            ],
            correctOptionId: "c",
            explanation:
              "CASPs operating trading platforms must maintain a minimum capital of €150,000 under MiCA requirements.",
          },
          {
            question: "How many types of crypto-asset services are defined under MiCA?",
            options: [
              { id: "a", text: "5" },
              { id: "b", text: "7" },
              { id: "c", text: "9" },
              { id: "d", text: "12" },
            ],
            correctOptionId: "c",
            explanation:
              "MiCA defines 9 types of crypto-asset services: custody, trading platforms, exchange, order execution, placing, reception/transmission, advice, portfolio management, and transfer services.",
          },
          {
            question: "What does 'passporting' mean for authorized CASPs?",
            options: [
              { id: "a", text: "They must apply for separate licenses in each EU country" },
              {
                id: "b",
                text: "They can operate across all EU member states with a single license",
              },
              { id: "c", text: "They can only operate in their home country" },
              { id: "d", text: "They must relocate their headquarters to Brussels" },
            ],
            correctOptionId: "b",
            explanation:
              "Passporting rights allow authorized CASPs to provide services across all EU member states using their single home country authorization.",
          },
        ],
      },
      {
        id: `mica-consumer-protection-${nanoid(8)}`,
        title: "Consumer Protection & Disclosure",
        description: "MiCA requirements for consumer protection and transparency",
        content: `# Consumer Protection & Disclosure Requirements

## White Paper Requirements
Issuers of crypto-assets must publish a white paper containing:
- Description of the issuer and project
- Rights and obligations attached to crypto-assets
- Underlying technology description
- Risk factors
- Environmental impact assessment

## Marketing Communications
All marketing must:
- Be clearly identifiable as marketing
- Be fair, clear, and not misleading
- Consistent with white paper information
- Include prominent risk warnings

## Right of Withdrawal
- 14-day cooling-off period for retail purchases
- Full refund rights during this period
- Clear withdrawal process required

## Complaint Handling
CASPs must have:
- Clear, fair complaint procedures
- Free complaint submission
- Response within reasonable timeframe
- Records of all complaints

## Segregation of Client Assets
- Client funds must be segregated from CASP funds
- Third-party custodian requirements
- Insurance or guarantee requirements`,
        duration: 30,
        order: 3,
        isRequired: true,
        category: "Crypto Regulations",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "What is the cooling-off period for retail crypto-asset purchases under MiCA?",
            options: [
              { id: "a", text: "7 days" },
              { id: "b", text: "14 days" },
              { id: "c", text: "30 days" },
              { id: "d", text: "No cooling-off period exists" },
            ],
            correctOptionId: "b",
            explanation:
              "MiCA provides a 14-day right of withdrawal for retail purchasers, allowing them to cancel their purchase and receive a full refund.",
          },
          {
            question: "Which of the following must be included in a crypto-asset white paper?",
            options: [
              { id: "a", text: "Environmental impact assessment" },
              { id: "b", text: "Guaranteed return projections" },
              { id: "c", text: "Celebrity endorsements" },
              { id: "d", text: "Future token price predictions" },
            ],
            correctOptionId: "a",
            explanation:
              "White papers must include an environmental impact assessment, among other disclosures including issuer description, rights/obligations, technology description, and risk factors.",
          },
          {
            question: "What does MiCA require regarding client assets held by CASPs?",
            options: [
              { id: "a", text: "They can be pooled with CASP operating funds" },
              { id: "b", text: "They must be segregated from CASP funds" },
              { id: "c", text: "They must be converted to stablecoins" },
              { id: "d", text: "They must be held in cold storage only" },
            ],
            correctOptionId: "b",
            explanation:
              "MiCA requires client funds to be segregated from CASP operational funds, with additional requirements for third-party custody and insurance/guarantees.",
          },
        ],
      },
      {
        id: `mica-stablecoins-${nanoid(8)}`,
        title: "Stablecoin Regulations (ARTs & EMTs)",
        description: "Understanding regulations for Asset-Referenced Tokens and E-Money Tokens",
        content: `# Stablecoin Regulations: ARTs & EMTs

## Asset-Referenced Tokens (ARTs)
Tokens that maintain stable value by referencing multiple assets (currencies, commodities, crypto-assets).

### ART Requirements
- Authorization from competent authority
- Reserve assets equal to 100% of tokens issued
- Independent custody of reserve assets
- Regular reserve audits
- Detailed white paper and disclosure

### Significant ARTs
Additional requirements for ARTs with:
- Customer base > 10 million
- Value of issued tokens > €5 billion
- Transaction volume > €500 million/day

## E-Money Tokens (EMTs)
Tokens that reference a single official currency (like EUR or USD).

### EMT Requirements
- Issuer must be authorized credit institution or e-money institution
- 1:1 backing with official currency
- Redemption at par value on demand
- No interest payments to holders

### Significant EMTs
Same thresholds as ARTs for enhanced supervision.

## Reserve Requirements
- Liquid, low-risk assets
- Regular stress testing
- Third-party custody
- Detailed reserve composition disclosure`,
        duration: 25,
        order: 4,
        isRequired: true,
        category: "Crypto Regulations",
        difficulty: "intermediate",
        certificationAvailable: true,
        questions: [
          {
            question:
              "What distinguishes an E-Money Token (EMT) from an Asset-Referenced Token (ART)?",
            options: [
              { id: "a", text: "EMTs reference multiple currencies, ARTs reference one" },
              {
                id: "b",
                text: "EMTs reference a single official currency, ARTs reference multiple assets",
              },
              { id: "c", text: "EMTs are not regulated under MiCA" },
              { id: "d", text: "There is no difference" },
            ],
            correctOptionId: "b",
            explanation:
              "EMTs reference a single official currency (e.g., EUR-backed stablecoins), while ARTs maintain value by referencing multiple assets like currencies, commodities, or crypto-assets.",
          },
          {
            question:
              "At what token value threshold does an ART become classified as 'significant'?",
            options: [
              { id: "a", text: "€1 billion" },
              { id: "b", text: "€5 billion" },
              { id: "c", text: "€10 billion" },
              { id: "d", text: "€50 billion" },
            ],
            correctOptionId: "b",
            explanation:
              "An ART becomes 'significant' when the value of issued tokens exceeds €5 billion, along with other thresholds for customer base (10 million) and transaction volume (€500 million/day).",
          },
          {
            question: "What is required for EMT reserve backing?",
            options: [
              { id: "a", text: "50% backing with the official currency" },
              { id: "b", text: "1:1 backing with the official currency" },
              { id: "c", text: "Backing with a basket of crypto-assets" },
              { id: "d", text: "No specific backing requirements" },
            ],
            correctOptionId: "b",
            explanation:
              "EMTs require 1:1 backing with the referenced official currency, ensuring holders can redeem tokens at par value on demand.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 3: DORA Operational Resilience
  // ============================================
  {
    title: "DORA Operational Resilience",
    description:
      "Complete training on the Digital Operational Resilience Act covering ICT risk management, incident reporting, testing requirements, and third-party risk management for financial entities.",
    category: "Operational Resilience",
    difficultyLevel: "advanced",
    durationMinutes: 150,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `dora-framework-${nanoid(8)}`,
        title: "DORA Framework & Scope",
        description:
          "Understanding the Digital Operational Resilience Act objectives and applicability",
        content: `# DORA Framework & Scope

## What is DORA?
The Digital Operational Resilience Act (DORA) is an EU regulation establishing a comprehensive framework for digital operational resilience in the financial sector. It entered into force on January 16, 2023, with application from January 17, 2025.

## Objectives
1. Strengthen ICT risk management across the financial sector
2. Harmonize digital resilience requirements across EU
3. Establish incident reporting framework
4. Mandate resilience testing
5. Regulate critical ICT third-party providers

## Entities in Scope
- Credit institutions (banks)
- Payment institutions
- Investment firms
- Insurance companies
- Crypto-asset service providers (CASPs)
- ICT third-party service providers

## Five Pillars of DORA
1. **ICT Risk Management** - Governance framework for ICT risks
2. **ICT-Related Incident Management** - Detection, reporting, response
3. **Digital Operational Resilience Testing** - Testing programs
4. **ICT Third-Party Risk Management** - Vendor oversight
5. **Information Sharing** - Cyber threat intelligence sharing

## Proportionality Principle
Requirements are proportionate to size, risk profile, and complexity of the entity.`,
        duration: 35,
        order: 1,
        isRequired: true,
        category: "Operational Resilience",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "When does DORA become fully applicable?",
            options: [
              { id: "a", text: "January 16, 2023" },
              { id: "b", text: "January 17, 2025" },
              { id: "c", text: "December 30, 2024" },
              { id: "d", text: "July 1, 2025" },
            ],
            correctOptionId: "b",
            explanation:
              "While DORA entered into force on January 16, 2023, it became fully applicable on January 17, 2025. As of 2026, full compliance is mandatory with no transition periods remaining.",
          },
          {
            question: "How many pillars does the DORA framework consist of?",
            options: [
              { id: "a", text: "3" },
              { id: "b", text: "4" },
              { id: "c", text: "5" },
              { id: "d", text: "7" },
            ],
            correctOptionId: "c",
            explanation:
              "DORA has five pillars: ICT Risk Management, Incident Management, Resilience Testing, Third-Party Risk Management, and Information Sharing.",
          },
          {
            question: "Which entities are in scope for DORA compliance?",
            options: [
              { id: "a", text: "Only traditional banks" },
              { id: "b", text: "Only crypto-asset service providers" },
              {
                id: "c",
                text: "All financial entities including CASPs and critical ICT providers",
              },
              { id: "d", text: "Only entities with over 500 employees" },
            ],
            correctOptionId: "c",
            explanation:
              "DORA applies broadly to financial entities including banks, payment institutions, investment firms, insurers, CASPs, and critical ICT third-party service providers.",
          },
        ],
      },
      {
        id: `dora-ict-risk-${nanoid(8)}`,
        title: "ICT Risk Management Framework",
        description: "Establishing and maintaining ICT risk management capabilities",
        content: `# ICT Risk Management Framework

## Management Body Responsibilities
The management body must:
- Define and approve ICT risk management framework
- Bear ultimate responsibility for ICT risk management
- Allocate adequate budget for digital resilience
- Ensure continuous learning on ICT risks
- Review ICT risk policies annually

## ICT Risk Management Framework Elements

### 1. Governance
- Clear ICT risk management strategy
- Defined roles and responsibilities
- ICT risk appetite statement
- Regular reporting to management

### 2. Identification
- Asset inventory (hardware, software, data)
- Business function mapping to ICT assets
- ICT risk identification and assessment
- Threat landscape monitoring

### 3. Protection & Prevention
- Access control and identity management
- Network security measures
- Data protection and encryption
- Vulnerability management
- Change management procedures

### 4. Detection
- Continuous monitoring capabilities
- Anomaly detection systems
- Security event logging
- Alert mechanisms

### 5. Response & Recovery
- Incident response procedures
- Business continuity plans
- Disaster recovery capabilities
- Communication plans

## Documentation Requirements
- ICT risk management policy
- ICT security policy
- Business continuity policy
- ICT asset register
- Third-party risk register`,
        duration: 40,
        order: 2,
        isRequired: true,
        category: "Operational Resilience",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "How often must ICT risk policies be reviewed under DORA?",
            options: [
              { id: "a", text: "Every 6 months" },
              { id: "b", text: "Annually" },
              { id: "c", text: "Every 2 years" },
              { id: "d", text: "Only after an incident" },
            ],
            correctOptionId: "b",
            explanation: "DORA requires annual review of ICT risk policies by the management body.",
          },
          {
            question: "Who bears ultimate responsibility for ICT risk management under DORA?",
            options: [
              { id: "a", text: "The IT department" },
              { id: "b", text: "The Chief Information Security Officer (CISO)" },
              { id: "c", text: "The management body (board level)" },
              { id: "d", text: "External auditors" },
            ],
            correctOptionId: "c",
            explanation:
              "Under DORA, the management body (board level) bears ultimate responsibility for ICT risk management and must define and approve the ICT risk management framework.",
          },
          {
            question:
              "Which of the following is NOT a core element of the ICT Risk Management Framework?",
            options: [
              { id: "a", text: "Identification" },
              { id: "b", text: "Detection" },
              { id: "c", text: "Profit optimization" },
              { id: "d", text: "Response & Recovery" },
            ],
            correctOptionId: "c",
            explanation:
              "The ICT Risk Management Framework includes Governance, Identification, Protection/Prevention, Detection, and Response/Recovery - not profit optimization.",
          },
        ],
      },
      {
        id: `dora-incident-${nanoid(8)}`,
        title: "Incident Reporting & Classification",
        description: "Understanding ICT incident classification and reporting requirements",
        content: `# ICT Incident Reporting & Classification

## Incident Classification Criteria
Major ICT-related incidents are classified based on:

### Impact Criteria
- Number of clients/counterparties affected
- Amount of transactions affected
- Duration of the incident
- Data losses involved
- Criticality of services affected
- Economic impact

### Classification Thresholds
**Major Incident** if meeting thresholds in:
- Client impact: >10% or >100,000 clients
- Transaction impact: >10% or significant value
- Duration: >2 hours for critical functions
- Data breach: Any involving sensitive data
- Economic impact: >0.5% of CET1 capital

## Reporting Timelines
1. **Initial Notification**: Within 4 hours of classification as major
2. **Intermediate Report**: Within 72 hours
3. **Final Report**: Within 1 month of incident resolution

## Report Contents
- Incident description and timeline
- Root cause analysis
- Impact assessment
- Remediation measures taken
- Lessons learned

## Reporting Channels
Reports submitted to competent authority via designated channels. ESMA maintains central hub for cross-border incidents.

## Documentation
Maintain incident register with all ICT incidents (not just major ones) for supervisory review.`,
        duration: 35,
        order: 3,
        isRequired: true,
        category: "Operational Resilience",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question:
              "What is the deadline for initial notification of a major ICT incident under DORA?",
            options: [
              { id: "a", text: "Within 1 hour" },
              { id: "b", text: "Within 4 hours" },
              { id: "c", text: "Within 24 hours" },
              { id: "d", text: "Within 72 hours" },
            ],
            correctOptionId: "b",
            explanation:
              "Initial notification of a major ICT incident must be submitted within 4 hours of classification as a major incident.",
          },
          {
            question: "When must the final incident report be submitted?",
            options: [
              { id: "a", text: "Within 72 hours" },
              { id: "b", text: "Within 1 week" },
              { id: "c", text: "Within 1 month of incident resolution" },
              { id: "d", text: "Within 3 months" },
            ],
            correctOptionId: "c",
            explanation:
              "The final report must be submitted within 1 month of incident resolution, following the initial notification (4 hours) and intermediate report (72 hours).",
          },
          {
            question:
              "An incident affecting more than what percentage of clients may be classified as major?",
            options: [
              { id: "a", text: "5%" },
              { id: "b", text: "10%" },
              { id: "c", text: "25%" },
              { id: "d", text: "50%" },
            ],
            correctOptionId: "b",
            explanation:
              "An incident affecting more than 10% of clients (or more than 100,000 clients in absolute terms) meets the threshold for classification as a major incident.",
          },
        ],
      },
      {
        id: `dora-testing-${nanoid(8)}`,
        title: "Digital Resilience Testing",
        description: "Requirements for testing ICT systems and operational resilience",
        content: `# Digital Operational Resilience Testing

## Testing Program Requirements
All in-scope entities must establish a testing program including:

### Basic Testing (All Entities)
- Vulnerability assessments and scans
- Open-source analysis
- Network security assessments
- Gap analyses
- Physical security reviews
- Questionnaires and scanning solutions
- Source code reviews
- Scenario-based testing
- Compatibility testing
- Performance testing
- End-to-end testing
- Penetration testing

### Frequency
- Basic testing: Annual minimum
- Critical systems: More frequent testing required

## Advanced Testing: TLPT
**Threat-Led Penetration Testing (TLPT)** required for significant entities.

### TLPT Requirements
- Based on real threat intelligence
- Tests live production systems
- Conducted by qualified external testers
- Covers critical business functions
- At least every 3 years

### TLPT Process
1. Scoping phase
2. Threat intelligence gathering
3. Red team testing
4. Analysis and reporting
5. Remediation planning

## Testing Documentation
- Test plans and methodologies
- Test results and findings
- Remediation actions and timelines
- Management sign-off

## Third-Party Testing
Testing must cover critical ICT third-party service providers.`,
        duration: 40,
        order: 4,
        isRequired: true,
        category: "Operational Resilience",
        difficulty: "advanced",
        certificationAvailable: true,
        questions: [
          {
            question: "How often must Threat-Led Penetration Testing (TLPT) be conducted?",
            options: [
              { id: "a", text: "Monthly" },
              { id: "b", text: "Annually" },
              { id: "c", text: "At least every 3 years" },
              { id: "d", text: "Every 5 years" },
            ],
            correctOptionId: "c",
            explanation:
              "TLPT must be conducted at least every 3 years for significant entities, testing live production systems based on real threat intelligence.",
          },
          {
            question: "What distinguishes TLPT from regular penetration testing?",
            options: [
              { id: "a", text: "TLPT uses automated tools only" },
              {
                id: "b",
                text: "TLPT is based on real threat intelligence and tests live production",
              },
              { id: "c", text: "TLPT only tests network security" },
              { id: "d", text: "TLPT is conducted by internal teams only" },
            ],
            correctOptionId: "b",
            explanation:
              "TLPT is distinguished by being based on real threat intelligence, testing live production systems, and being conducted by qualified external testers.",
          },
          {
            question: "What is the minimum frequency for basic ICT testing?",
            options: [
              { id: "a", text: "Quarterly" },
              { id: "b", text: "Semi-annually" },
              { id: "c", text: "Annually" },
              { id: "d", text: "Every 2 years" },
            ],
            correctOptionId: "c",
            explanation:
              "Basic testing must be conducted at minimum annually, with more frequent testing required for critical systems.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 4: Data Protection Officer Training
  // ============================================
  {
    title: "Data Protection Officer Training",
    description:
      "Comprehensive training for Data Protection Officers covering appointment requirements, responsibilities, independence, and practical DPO duties under GDPR.",
    category: "Professional Development",
    difficultyLevel: "advanced",
    durationMinutes: 180,
    certificationAvailable: true,
    isRequired: false,
    modules: [
      {
        id: `dpo-role-${nanoid(8)}`,
        title: "The DPO Role & Appointment",
        description: "Understanding when a DPO is required and qualification requirements",
        content: `# The DPO Role & Appointment

## When is a DPO Required? (Article 37)
A DPO must be appointed when:

### Mandatory Appointment
1. **Public authority or body** - All public sector organizations
2. **Core activities involve large-scale monitoring** - Regular and systematic monitoring of data subjects
3. **Core activities involve special categories** - Large-scale processing of sensitive data or criminal records

### Voluntary Appointment
Organizations may voluntarily appoint a DPO even when not legally required.

## DPO Qualifications
GDPR requires "expert knowledge of data protection law and practices":
- Deep understanding of GDPR and national data protection laws
- Understanding of the organization's operations and sector
- Ability to advise on DPIAs and compliance measures
- Communication skills for stakeholder engagement

## Appointment Formalities
- Formal designation in writing
- Publish DPO contact details
- Communicate appointment to supervisory authority
- Ensure accessibility for data subjects and authorities

## Group DPO
A group of undertakings may appoint a single DPO, provided they are easily accessible from each establishment.

## External DPO
DPO function can be outsourced based on a service contract, common for SMEs.`,
        duration: 40,
        order: 1,
        isRequired: true,
        category: "Professional Development",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "Under which GDPR article is DPO appointment mandated?",
            options: [
              { id: "a", text: "Article 25" },
              { id: "b", text: "Article 32" },
              { id: "c", text: "Article 37" },
              { id: "d", text: "Article 45" },
            ],
            correctOptionId: "c",
            explanation:
              "Article 37 of GDPR specifies when a DPO must be appointed, including for public authorities and organizations with large-scale monitoring or special category data processing.",
          },
          {
            question: "Can a group of companies share a single DPO?",
            options: [
              { id: "a", text: "No, each company must have its own DPO" },
              {
                id: "b",
                text: "Yes, provided the DPO is easily accessible from each establishment",
              },
              { id: "c", text: "Only if they are in the same EU member state" },
              { id: "d", text: "Only for companies with fewer than 250 employees" },
            ],
            correctOptionId: "b",
            explanation:
              "A group of undertakings may appoint a single DPO, provided they are easily accessible from each establishment.",
          },
          {
            question: "Which of the following is NOT a mandatory DPO appointment trigger?",
            options: [
              { id: "a", text: "Being a public authority" },
              { id: "b", text: "Processing more than 1000 customer records" },
              { id: "c", text: "Large-scale systematic monitoring as core activity" },
              { id: "d", text: "Large-scale processing of special category data" },
            ],
            correctOptionId: "b",
            explanation:
              "Processing a specific number of records is not a DPO appointment trigger. The triggers are: being a public authority, large-scale monitoring, or large-scale special category data processing.",
          },
        ],
      },
      {
        id: `dpo-tasks-${nanoid(8)}`,
        title: "DPO Tasks & Responsibilities",
        description: "Core duties and responsibilities of the Data Protection Officer",
        content: `# DPO Tasks & Responsibilities (Article 39)

## Minimum Tasks

### 1. Inform and Advise
- Inform controller/processor and employees of their obligations
- Advise on data protection matters
- Provide guidance on privacy by design

### 2. Monitor Compliance
- Monitor GDPR compliance and other data protection laws
- Monitor controller's policies
- Assign responsibilities
- Oversee awareness-raising and training
- Conduct audits

### 3. Advise on DPIAs
- Provide advice on Data Protection Impact Assessments
- Monitor DPIA process
- Advise whether to carry out a DPIA
- Advise on methodology and safeguards

### 4. Cooperate with Supervisory Authority
- Act as contact point for supervisory authority
- Facilitate inspections and audits
- Consult with authority on any matter

### 5. Point of Contact for Data Subjects
- Handle data subject inquiries
- Facilitate exercise of data subject rights

## Additional Tasks
DPOs may take on additional responsibilities, such as:
- Managing data breach notifications
- Maintaining Records of Processing Activities
- Overseeing data transfers
- Vendor due diligence coordination

## Conflict of Interest Prevention
DPO cannot hold positions that determine purposes and means of processing.`,
        duration: 45,
        order: 2,
        isRequired: true,
        category: "Professional Development",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "Which GDPR article outlines the tasks of the DPO?",
            options: [
              { id: "a", text: "Article 37" },
              { id: "b", text: "Article 38" },
              { id: "c", text: "Article 39" },
              { id: "d", text: "Article 40" },
            ],
            correctOptionId: "c",
            explanation:
              "Article 39 outlines the minimum tasks of the DPO, including informing, monitoring compliance, advising on DPIAs, and cooperating with supervisory authorities.",
          },
          {
            question: "Which of the following is a core DPO task?",
            options: [
              { id: "a", text: "Making final decisions on data processing operations" },
              { id: "b", text: "Monitoring GDPR compliance and advising on DPIAs" },
              { id: "c", text: "Signing data processing agreements" },
              { id: "d", text: "Determining budgets for data protection" },
            ],
            correctOptionId: "b",
            explanation:
              "Core DPO tasks include monitoring compliance, advising on DPIAs, informing employees, and cooperating with supervisory authorities.",
          },
          {
            question: "What position creates a conflict of interest for a DPO?",
            options: [
              { id: "a", text: "Legal counsel" },
              { id: "b", text: "Position that determines purposes and means of processing" },
              { id: "c", text: "Internal auditor" },
              { id: "d", text: "Compliance officer" },
            ],
            correctOptionId: "b",
            explanation:
              "A DPO cannot hold positions that determine the purposes and means of processing, such as CEO, COO, CFO, Head of Marketing, or Head of HR.",
          },
        ],
      },
      {
        id: `dpo-independence-${nanoid(8)}`,
        title: "DPO Independence & Protection",
        description: "Understanding the independence requirements and protections for DPOs",
        content: `# DPO Independence & Protection (Article 38)

## Independence Requirements

### No Instructions on Task Performance
- DPO shall not receive instructions regarding exercise of tasks
- DPO makes independent professional judgments
- Management cannot direct DPO conclusions

### Direct Reporting
- DPO reports directly to highest management level
- Access to board/executive meetings when needed
- Regular reporting mechanisms

### Adequate Resources
Organization must provide:
- Adequate time to fulfill duties
- Financial resources for training and development
- Access to personal data and processing operations
- Access to other services (legal, HR, IT) for support
- Staff support if needed

## Protections

### Dismissal Protection
- Cannot be dismissed or penalized for performing tasks
- Employment protection for DPO role
- No adverse treatment for fulfilling duties

### Professional Secrecy
- DPO bound by confidentiality
- Applies to communications with data subjects
- Continues after leaving role

## Practical Independence Tips
1. Document all advice given
2. Maintain regular access to management
3. Keep records of resource requests
4. Document any pressure or interference
5. Separate DPO functions from operational roles`,
        duration: 40,
        order: 3,
        isRequired: true,
        category: "Professional Development",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "To whom should the DPO report?",
            options: [
              { id: "a", text: "IT department head" },
              { id: "b", text: "HR director" },
              { id: "c", text: "Directly to the highest management level" },
              { id: "d", text: "Legal department head" },
            ],
            correctOptionId: "c",
            explanation:
              "Article 38 requires the DPO to report directly to the highest management level, ensuring independence and appropriate visibility.",
          },
          {
            question:
              "Can management instruct the DPO on how to handle a specific data protection issue?",
            options: [
              { id: "a", text: "Yes, management has final authority" },
              {
                id: "b",
                text: "No, DPO must be free from instructions regarding task performance",
              },
              { id: "c", text: "Only if the DPO agrees" },
              { id: "d", text: "Only for major decisions" },
            ],
            correctOptionId: "b",
            explanation:
              "The DPO must be independent and cannot receive instructions regarding the exercise of their tasks. They make independent professional judgments.",
          },
          {
            question: "What protection does the DPO have regarding employment?",
            options: [
              { id: "a", text: "No special protection" },
              { id: "b", text: "Cannot be dismissed or penalized for performing DPO tasks" },
              { id: "c", text: "Guaranteed lifetime employment" },
              { id: "d", text: "Only protected during first year" },
            ],
            correctOptionId: "b",
            explanation:
              "DPOs are protected from dismissal or penalization for performing their tasks, ensuring they can act independently without fear of retaliation.",
          },
        ],
      },
      {
        id: `dpo-practical-${nanoid(8)}`,
        title: "Practical DPO Toolkit",
        description: "Essential tools, templates, and practical guidance for DPO operations",
        content: `# Practical DPO Toolkit

## Essential Documentation

### Records to Maintain
1. Records of Processing Activities (RoPA)
2. DPIA Register
3. Data Breach Log
4. DSAR Log and Responses
5. Training Records
6. Policy Version Control
7. Third-Party Agreements Register

### Key Policies to Oversee
- Privacy Policy (internal and external)
- Data Retention Policy
- Data Breach Response Plan
- DSAR Procedure
- Data Protection Policy
- Information Security Policy
- Third-Party Due Diligence Policy

## Audit and Monitoring

### Compliance Audit Schedule
- Annual comprehensive audit
- Quarterly spot checks
- Monthly KPI monitoring
- Ad-hoc reviews for new projects

### Key Metrics to Track
- DSAR response times
- Breach notification compliance
- Training completion rates
- Policy acknowledgment rates
- Third-party compliance status

## Stakeholder Engagement

### Regular Touchpoints
- Monthly compliance committee meetings
- Quarterly board updates
- Annual training program
- Privacy by design consultations

## Technology Tools
- Privacy management platforms
- DSAR automation tools
- Consent management systems
- Data discovery tools
- Incident management systems`,
        duration: 55,
        order: 4,
        isRequired: true,
        category: "Professional Development",
        difficulty: "advanced",
        certificationAvailable: true,
        questions: [
          {
            question: "What is RoPA in the context of DPO responsibilities?",
            options: [
              { id: "a", text: "Risk of Processing Assessment" },
              { id: "b", text: "Records of Processing Activities" },
              { id: "c", text: "Register of Privacy Authorities" },
              { id: "d", text: "Rights of Personal Access" },
            ],
            correctOptionId: "b",
            explanation:
              "RoPA stands for Records of Processing Activities, a mandatory documentation requirement under GDPR Article 30.",
          },
          {
            question: "How often should a comprehensive compliance audit be conducted?",
            options: [
              { id: "a", text: "Monthly" },
              { id: "b", text: "Quarterly" },
              { id: "c", text: "Annually" },
              { id: "d", text: "Every 5 years" },
            ],
            correctOptionId: "c",
            explanation:
              "A comprehensive compliance audit should be conducted annually, supplemented by quarterly spot checks and monthly KPI monitoring.",
          },
          {
            question: "Which of the following is a key metric a DPO should track?",
            options: [
              { id: "a", text: "Revenue growth" },
              { id: "b", text: "Customer acquisition cost" },
              { id: "c", text: "DSAR response times" },
              { id: "d", text: "Employee satisfaction scores" },
            ],
            correctOptionId: "c",
            explanation:
              "DPOs should track metrics like DSAR response times, breach notification compliance, training completion rates, and policy acknowledgment rates.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 5: Incident Response Training
  // ============================================
  {
    title: "Incident Response Training",
    description:
      "Essential training on data breach detection, response procedures, notification requirements, and post-incident analysis for privacy and security professionals.",
    category: "Security & Compliance",
    difficultyLevel: "intermediate",
    durationMinutes: 120,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `incident-detection-${nanoid(8)}`,
        title: "Breach Detection & Classification",
        description: "Identifying and classifying data breaches effectively",
        content: `# Breach Detection & Classification

## What Constitutes a Personal Data Breach?
Under GDPR Article 4(12), a personal data breach is:
"A breach of security leading to accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to, personal data."

## Types of Breaches

### Confidentiality Breach
Unauthorized or accidental disclosure or access to personal data.
- Examples: Phishing attacks, misdirected emails, unauthorized access

### Integrity Breach
Unauthorized or accidental alteration of personal data.
- Examples: Ransomware corruption, unauthorized modifications

### Availability Breach
Accidental or unauthorized loss of access to personal data.
- Examples: Ransomware encryption, accidental deletion, system outages

## Detection Sources
- Security monitoring systems (SIEM)
- Employee reports
- Customer complaints
- Automated alerts
- Third-party notifications
- Audit findings
- Penetration testing

## Initial Assessment Questions
1. What type of data is affected?
2. How many data subjects are affected?
3. What caused the breach?
4. Is the breach ongoing?
5. What systems/services are affected?
6. Is there evidence of data exfiltration?`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Security & Compliance",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "Which of the following is an example of an availability breach?",
            options: [
              { id: "a", text: "Misdirected email with customer data" },
              { id: "b", text: "Ransomware encrypting database" },
              { id: "c", text: "Phishing attack obtaining credentials" },
              { id: "d", text: "Unauthorized database modifications" },
            ],
            correctOptionId: "b",
            explanation:
              "Ransomware encrypting a database is an availability breach because it causes loss of access to personal data. Misdirected email is a confidentiality breach.",
          },
          {
            question: "Under GDPR, what constitutes a personal data breach?",
            options: [
              { id: "a", text: "Only external hacking incidents" },
              { id: "b", text: "Only intentional malicious attacks" },
              {
                id: "c",
                text: "Any security breach leading to destruction, loss, alteration, or unauthorized disclosure",
              },
              { id: "d", text: "Only breaches affecting more than 1000 people" },
            ],
            correctOptionId: "c",
            explanation:
              "GDPR Article 4(12) defines a breach broadly as any security breach leading to destruction, loss, alteration, or unauthorized disclosure - including accidental incidents.",
          },
          {
            question: "What is the first question to ask when assessing a potential breach?",
            options: [
              { id: "a", text: "Who should we blame?" },
              { id: "b", text: "What type of data is affected?" },
              { id: "c", text: "Should we notify the press?" },
              { id: "d", text: "How much will this cost us?" },
            ],
            correctOptionId: "b",
            explanation:
              "The first assessment question should focus on understanding what type of data is affected to determine the severity and notification requirements.",
          },
        ],
      },
      {
        id: `incident-response-${nanoid(8)}`,
        title: "Incident Response Procedures",
        description: "Step-by-step response procedures for data breaches",
        content: `# Incident Response Procedures

## Incident Response Team
- **Incident Commander** - Overall coordination
- **Technical Lead** - Technical investigation and containment
- **Legal/Compliance** - Regulatory assessment and notifications
- **Communications** - Internal and external messaging
- **Executive Sponsor** - Decision authority

## Response Phases

### Phase 1: Containment (First 24 Hours)
1. Isolate affected systems
2. Preserve evidence (logs, images)
3. Stop ongoing data exfiltration
4. Document all actions taken
5. Activate incident response team

### Phase 2: Assessment (24-48 Hours)
1. Determine scope of breach
2. Identify affected data types and volumes
3. Determine affected data subjects
4. Assess risk to individuals
5. Identify root cause

### Phase 3: Eradication
1. Remove threat actors/malware
2. Close vulnerability exploited
3. Reset compromised credentials
4. Apply security patches
5. Verify system integrity

### Phase 4: Recovery
1. Restore systems from clean backups
2. Implement additional controls
3. Monitor for re-occurrence
4. Resume normal operations

### Phase 5: Post-Incident
1. Complete notification requirements
2. Conduct lessons learned
3. Update incident response plan
4. Implement preventive measures`,
        duration: 35,
        order: 2,
        isRequired: true,
        category: "Security & Compliance",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "What is the primary goal of the containment phase?",
            options: [
              { id: "a", text: "Notify all affected individuals immediately" },
              { id: "b", text: "Stop the breach and preserve evidence" },
              { id: "c", text: "Identify who caused the breach" },
              { id: "d", text: "Issue a press release" },
            ],
            correctOptionId: "b",
            explanation:
              "The containment phase focuses on stopping the breach (isolating systems, stopping exfiltration) and preserving evidence for investigation.",
          },
          {
            question: "Who should be part of an Incident Response Team?",
            options: [
              { id: "a", text: "Only IT staff" },
              { id: "b", text: "Only legal and compliance" },
              {
                id: "c",
                text: "Cross-functional team including technical, legal, communications, and executive",
              },
              { id: "d", text: "Only external consultants" },
            ],
            correctOptionId: "c",
            explanation:
              "An effective IRT requires cross-functional representation including Incident Commander, Technical Lead, Legal/Compliance, Communications, and Executive Sponsor.",
          },
          {
            question: "During which phase should lessons learned be conducted?",
            options: [
              { id: "a", text: "Containment" },
              { id: "b", text: "Assessment" },
              { id: "c", text: "Eradication" },
              { id: "d", text: "Post-Incident" },
            ],
            correctOptionId: "d",
            explanation:
              "Lessons learned should be conducted during the Post-Incident phase, after the breach has been contained, eradicated, and systems recovered.",
          },
        ],
      },
      {
        id: `incident-notification-${nanoid(8)}`,
        title: "Notification Requirements",
        description: "Understanding breach notification obligations under various regulations",
        content: `# Breach Notification Requirements

## GDPR Notification Requirements

### Supervisory Authority Notification (Article 33)
**When**: Within 72 hours of becoming aware
**Required**: Unless unlikely to result in risk to individuals
**Contents**:
- Nature of breach
- Categories and approximate number of affected data subjects
- Contact details of DPO
- Likely consequences
- Measures taken or proposed

### Data Subject Notification (Article 34)
**When**: Without undue delay
**Required**: When high risk to individuals
**Contents**:
- Clear and plain language description
- Contact details of DPO
- Likely consequences
- Measures taken to address breach

## Risk Assessment for Notification
Consider:
- Type of breach (confidentiality, integrity, availability)
- Nature, sensitivity, and volume of data
- Ease of identification of individuals
- Severity of consequences
- Special characteristics of individuals (e.g., children)
- Number of affected individuals

## Other Regulatory Notifications
- **DORA**: ICT incident reporting within 4 hours (major incidents)
- **MiCA**: Report significant incidents to competent authority
- **CCPA**: Notification required for breaches of unencrypted data
- **HIPAA**: 60 days for HHS notification

## Documentation
Maintain breach register documenting:
- Facts of the breach
- Effects
- Remedial actions
- Reasoning for notification decisions`,
        duration: 35,
        order: 3,
        isRequired: true,
        category: "Security & Compliance",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "What is the GDPR deadline for notifying the supervisory authority of a personal data breach?",
            options: [
              { id: "a", text: "24 hours" },
              { id: "b", text: "48 hours" },
              { id: "c", text: "72 hours" },
              { id: "d", text: "7 days" },
            ],
            correctOptionId: "c",
            explanation:
              "Under GDPR Article 33, supervisory authority notification must occur within 72 hours of becoming aware of the breach.",
          },
          {
            question: "When must data subjects be notified of a breach under GDPR?",
            options: [
              { id: "a", text: "Always, for any breach" },
              { id: "b", text: "When the breach is likely to result in high risk to individuals" },
              { id: "c", text: "Only if more than 5000 people affected" },
              { id: "d", text: "Only for financial data breaches" },
            ],
            correctOptionId: "b",
            explanation:
              "Data subjects must be notified when the breach is likely to result in a high risk to their rights and freedoms.",
          },
          {
            question: "What is the DORA timeline for reporting major ICT incidents?",
            options: [
              { id: "a", text: "4 hours" },
              { id: "b", text: "24 hours" },
              { id: "c", text: "72 hours" },
              { id: "d", text: "7 days" },
            ],
            correctOptionId: "a",
            explanation:
              "Under DORA, major ICT incidents must be reported within 4 hours, significantly faster than GDPR's 72-hour requirement.",
          },
        ],
      },
      {
        id: `incident-analysis-${nanoid(8)}`,
        title: "Post-Incident Analysis",
        description: "Conducting effective post-incident reviews and implementing improvements",
        content: `# Post-Incident Analysis

## Purpose of Post-Incident Review
1. Understand what happened
2. Identify what worked well
3. Identify what needs improvement
4. Prevent similar incidents
5. Improve response capabilities

## Post-Incident Review Meeting

### Timing
Conduct within 2 weeks of incident resolution

### Participants
- All incident response team members
- Affected business units
- Security and IT operations
- Senior management representative

### Agenda
1. Incident timeline reconstruction
2. Response effectiveness review
3. What worked well
4. What could be improved
5. Action items and owners

## Root Cause Analysis

### 5 Whys Technique
Keep asking "why" to get to root cause:
1. Why did the breach occur? (Phishing email clicked)
2. Why was it clicked? (Employee didn't recognize it)
3. Why not recognized? (Insufficient training)
4. Why insufficient? (Training not updated for new threats)
5. Why not updated? (No regular review process)
**Root cause**: Lack of regular training content review process

## Documentation and Reporting

### Post-Incident Report Contents
- Executive summary
- Incident timeline
- Impact assessment
- Root cause analysis
- Response effectiveness
- Lessons learned
- Recommendations
- Action plan with owners and deadlines

## Metrics to Track
- Mean time to detect (MTTD)
- Mean time to respond (MTTR)
- Mean time to contain (MTTC)
- Notification compliance rate`,
        duration: 20,
        order: 4,
        isRequired: true,
        category: "Security & Compliance",
        difficulty: "intermediate",
        certificationAvailable: true,
        questions: [
          {
            question: "When should a post-incident review be conducted?",
            options: [
              { id: "a", text: "During the incident" },
              { id: "b", text: "Within 2 weeks of incident resolution" },
              { id: "c", text: "6 months after the incident" },
              { id: "d", text: "Only for major incidents" },
            ],
            correctOptionId: "b",
            explanation:
              "Post-incident reviews should be conducted within 2 weeks of incident resolution, while details are still fresh.",
          },
          {
            question: "What technique involves repeatedly asking 'why' to identify root cause?",
            options: [
              { id: "a", text: "SWOT Analysis" },
              { id: "b", text: "5 Whys" },
              { id: "c", text: "RACI Matrix" },
              { id: "d", text: "Risk Register" },
            ],
            correctOptionId: "b",
            explanation:
              "The '5 Whys' technique involves repeatedly asking 'why' to drill down from symptoms to the underlying root cause.",
          },
          {
            question: "What does MTTD stand for in incident response metrics?",
            options: [
              { id: "a", text: "Mean Time to Deploy" },
              { id: "b", text: "Mean Time to Detect" },
              { id: "c", text: "Maximum Time to Document" },
              { id: "d", text: "Minimum Time to Disclose" },
            ],
            correctOptionId: "b",
            explanation:
              "MTTD stands for Mean Time to Detect - the average time between a breach occurring and being detected.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 6: Third-Party Risk Management
  // ============================================
  {
    title: "Third-Party Risk Management",
    description:
      "Comprehensive training on managing vendor and third-party privacy risks including due diligence, contractual requirements, and ongoing monitoring.",
    category: "Risk Management",
    difficultyLevel: "intermediate",
    durationMinutes: 100,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `tprm-framework-${nanoid(8)}`,
        title: "Third-Party Risk Framework",
        description: "Understanding the framework for managing third-party privacy risks",
        content: `# Third-Party Risk Management Framework

## Why Third-Party Risk Matters
- Data breaches often originate from third parties
- Regulatory requirements extend to processors
- Reputation risk from vendor failures
- Financial penalties for non-compliant processors

## GDPR Controller-Processor Obligations

### Controller Responsibilities (Article 28)
- Use only processors with sufficient guarantees
- Ensure written contract with specific terms
- Monitor processor compliance
- Remain liable for data subject harm

### Processor Requirements
- Process only on documented instructions
- Ensure personnel confidentiality
- Implement appropriate security
- Assist controller with obligations
- Delete or return data after services end
- Demonstrate compliance

## Third-Party Risk Lifecycle

### 1. Planning
- Identify third-party needs
- Define risk appetite
- Establish assessment criteria

### 2. Due Diligence
- Security questionnaires
- Certifications review
- Reference checks
- On-site audits (for high-risk)

### 3. Contracting
- Data Processing Agreement
- SLAs for security and privacy
- Audit rights
- Breach notification requirements

### 4. Ongoing Monitoring
- Regular assessments
- Incident monitoring
- Performance reviews
- Re-certification tracking

### 5. Exit
- Data return or deletion
- Transition planning
- Certification of deletion`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Risk Management",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "Under GDPR, who is responsible for ensuring processors have sufficient guarantees?",
            options: [
              { id: "a", text: "The processor themselves" },
              { id: "b", text: "The controller" },
              { id: "c", text: "The supervisory authority" },
              { id: "d", text: "Data subjects" },
            ],
            correctOptionId: "b",
            explanation:
              "Under GDPR Article 28, controllers are responsible for using only processors providing sufficient guarantees to implement appropriate technical and organizational measures.",
          },
          {
            question:
              "Which phase of third-party risk management includes security questionnaires?",
            options: [
              { id: "a", text: "Planning" },
              { id: "b", text: "Due Diligence" },
              { id: "c", text: "Contracting" },
              { id: "d", text: "Exit" },
            ],
            correctOptionId: "b",
            explanation:
              "Security questionnaires, certification reviews, and reference checks are part of the Due Diligence phase.",
          },
          {
            question: "What must happen during the Exit phase of third-party management?",
            options: [
              { id: "a", text: "Initial risk assessment" },
              { id: "b", text: "Contract negotiation" },
              { id: "c", text: "Data return or deletion and certification" },
              { id: "d", text: "Security questionnaire review" },
            ],
            correctOptionId: "c",
            explanation:
              "The Exit phase includes data return or deletion, transition planning, and certification that data has been properly handled.",
          },
        ],
      },
      {
        id: `tprm-dpa-${nanoid(8)}`,
        title: "Data Processing Agreements",
        description: "Essential elements of compliant data processing agreements",
        content: `# Data Processing Agreements (Article 28)

## Mandatory DPA Elements
The contract must set out:

### 1. Subject Matter and Duration
- Description of processing
- Duration of processing
- Types of personal data
- Categories of data subjects

### 2. Nature and Purpose
- Why data is being processed
- Specific processing activities

### 3. Controller Instructions
- Processor acts only on documented instructions
- Unless required by law

### 4. Confidentiality
- Personnel authorized to process must commit to confidentiality
- Or be under statutory obligation

### 5. Security Measures
- Appropriate technical and organizational measures
- Article 32 compliance

### 6. Sub-Processor Requirements
- Prior authorization for sub-processors
- Same contractual obligations flow-down
- Processor remains liable

### 7. Assistance Obligations
- Support for data subject rights
- Help with security, breach notification, DPIAs
- Help with prior consultation

### 8. End of Processing
- Delete or return all personal data
- Delete existing copies unless law requires storage
- Certify deletion

### 9. Audit Rights
- Controller's right to audit
- Contribute to audits and inspections
- Provide necessary information

## Standard Contractual Clauses
EU Commission-approved SCCs can satisfy DPA requirements for processor relationships.`,
        duration: 25,
        order: 2,
        isRequired: true,
        category: "Risk Management",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "Which GDPR article specifies the requirements for data processing agreements?",
            options: [
              { id: "a", text: "Article 6" },
              { id: "b", text: "Article 17" },
              { id: "c", text: "Article 28" },
              { id: "d", text: "Article 35" },
            ],
            correctOptionId: "c",
            explanation:
              "Article 28 sets out the requirements for the relationship between controllers and processors, including mandatory DPA elements.",
          },
          {
            question: "What happens to personal data at the end of processing services?",
            options: [
              { id: "a", text: "Processor keeps it for future use" },
              { id: "b", text: "Processor must delete or return it and certify deletion" },
              { id: "c", text: "Data is automatically transferred to another processor" },
              { id: "d", text: "No specific requirements apply" },
            ],
            correctOptionId: "b",
            explanation:
              "At the end of processing services, the processor must delete or return all personal data and delete existing copies, unless law requires retention.",
          },
          {
            question: "What must happen before a processor engages a sub-processor?",
            options: [
              { id: "a", text: "No requirements - processors can freely engage sub-processors" },
              { id: "b", text: "Prior authorization from the controller" },
              { id: "c", text: "Notification to data subjects" },
              { id: "d", text: "Supervisory authority approval" },
            ],
            correctOptionId: "b",
            explanation:
              "Processors must obtain prior written authorization from the controller before engaging sub-processors.",
          },
        ],
      },
      {
        id: `tprm-monitoring-${nanoid(8)}`,
        title: "Vendor Assessment & Monitoring",
        description: "Conducting vendor assessments and ongoing monitoring programs",
        content: `# Vendor Assessment & Monitoring

## Risk-Based Assessment Approach

### Tier 1: Critical Vendors
- Process large volumes of sensitive data
- Core business dependency
- Full security assessment required
- Annual on-site audits
- Continuous monitoring

### Tier 2: Important Vendors
- Process personal data regularly
- Business operations impact
- Security questionnaire required
- Biennial assessments
- Regular performance reviews

### Tier 3: Standard Vendors
- Limited personal data access
- Lower business impact
- Self-attestation accepted
- Periodic reviews

## Assessment Methods

### Security Questionnaires
- SIG (Standard Information Gathering)
- CAIQ (Cloud Controls Matrix)
- Custom questionnaires

### Documentation Review
- SOC 2 Type II reports
- ISO 27001 certificates
- Penetration test results
- Privacy certifications

### On-Site Assessments
- Physical security review
- Process observations
- Staff interviews
- Technical controls review

## Ongoing Monitoring

### Continuous Monitoring
- Security rating services
- Breach monitoring
- Regulatory action alerts
- Financial stability monitoring

### Periodic Reviews
- Contract compliance verification
- SLA performance review
- Incident history analysis
- Certification renewal tracking

## Remediation Process
1. Document findings
2. Assess risk severity
3. Define remediation requirements
4. Set deadlines
5. Track closure
6. Escalate if not addressed`,
        duration: 25,
        order: 3,
        isRequired: true,
        category: "Risk Management",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "Which vendor tier requires annual on-site audits?",
            options: [
              { id: "a", text: "All tiers equally" },
              { id: "b", text: "Tier 1 (Critical vendors)" },
              { id: "c", text: "Tier 3 (Standard vendors)" },
              { id: "d", text: "No tier requires on-site audits" },
            ],
            correctOptionId: "b",
            explanation:
              "Tier 1 critical vendors, who process large volumes of sensitive data and have core business dependency, require annual on-site audits.",
          },
          {
            question: "What is SIG in the context of vendor assessment?",
            options: [
              { id: "a", text: "Security Intelligence Gateway" },
              { id: "b", text: "Standard Information Gathering questionnaire" },
              { id: "c", text: "Security Incident Guide" },
              { id: "d", text: "System Integration Group" },
            ],
            correctOptionId: "b",
            explanation:
              "SIG (Standard Information Gathering) is a widely-used standardized security questionnaire for vendor assessments.",
          },
          {
            question: "What type of report provides independent assurance on a vendor's controls?",
            options: [
              { id: "a", text: "Marketing brochure" },
              { id: "b", text: "SOC 2 Type II report" },
              { id: "c", text: "Annual financial report" },
              { id: "d", text: "Employee satisfaction survey" },
            ],
            correctOptionId: "b",
            explanation:
              "SOC 2 Type II reports provide independent third-party assurance on the operating effectiveness of a vendor's security, availability, processing integrity, confidentiality, and privacy controls.",
          },
        ],
      },
      {
        id: `tprm-blockchain-${nanoid(8)}`,
        title: "Third-Party Risks in Blockchain",
        description:
          "Special considerations for third-party risks in blockchain and DeFi ecosystems",
        content: `# Third-Party Risks in Blockchain Ecosystems

## Unique Blockchain Third-Party Considerations

### Smart Contract Risks
- Audit requirements for deployed contracts
- Oracle provider reliability
- Protocol upgrade governance
- Bridge security dependencies

### Node Infrastructure Providers
- Data availability guarantees
- Geographic distribution
- Censorship resistance
- Performance SLAs

### Custody Providers
- Key management practices
- Multi-signature requirements
- Insurance coverage
- Regulatory compliance

## DeFi Protocol Risks

### Protocol Dependencies
- Composability risks ("money legos")
- Cascading failure potential
- Governance token concentration
- Economic attack vectors

### Liquidity Providers
- Impermanent loss risks
- Smart contract exposure
- Rug pull vulnerabilities
- Flash loan attack vectors

## Due Diligence for Crypto Third Parties

### Technical Assessment
- Smart contract audits (multiple auditors)
- Bug bounty program existence
- Open-source code review
- Incident response history

### Operational Assessment
- Team background verification
- Token distribution analysis
- Treasury management practices
- Community governance model

### Regulatory Compliance
- Licensing status (MiCA, etc.)
- AML/KYC implementation
- Sanctions screening
- Travel Rule compliance

## Ongoing Monitoring
- On-chain activity monitoring
- Governance proposal tracking
- Security incident alerts
- Regulatory enforcement tracking`,
        duration: 20,
        order: 4,
        isRequired: true,
        category: "Risk Management",
        difficulty: "intermediate",
        certificationAvailable: true,
        questions: [
          {
            question: "What is a key third-party risk unique to DeFi protocols?",
            options: [
              { id: "a", text: "Employee background checks" },
              { id: "b", text: "Composability and cascading failure potential" },
              { id: "c", text: "Physical security of data centers" },
              { id: "d", text: "Traditional credit risk" },
            ],
            correctOptionId: "b",
            explanation:
              "DeFi's composability ('money legos') creates unique risks where failures in one protocol can cascade through interconnected protocols.",
          },
          {
            question: "How many smart contract auditors should review a critical DeFi protocol?",
            options: [
              { id: "a", text: "None needed if open source" },
              { id: "b", text: "One is sufficient" },
              { id: "c", text: "Multiple auditors recommended" },
              { id: "d", text: "Audits are not relevant for blockchain" },
            ],
            correctOptionId: "c",
            explanation:
              "Multiple independent smart contract auditors are recommended for critical protocols, as different auditors may catch different vulnerabilities.",
          },
          {
            question: "What should be monitored for blockchain custody providers?",
            options: [
              { id: "a", text: "Only transaction volumes" },
              {
                id: "b",
                text: "Key management practices, multi-sig requirements, and insurance coverage",
              },
              { id: "c", text: "Only their token price" },
              { id: "d", text: "Social media followers" },
            ],
            correctOptionId: "b",
            explanation:
              "Custody providers should be assessed on key management practices, multi-signature requirements, insurance coverage, and regulatory compliance.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 7: Crypto-Shredding & Data Erasure
  // ============================================
  {
    title: "Crypto-Shredding & Data Erasure",
    description:
      "Technical training on implementing the right to erasure in blockchain environments using crypto-shredding and other privacy-preserving techniques.",
    category: "Technical Privacy",
    difficultyLevel: "advanced",
    durationMinutes: 90,
    certificationAvailable: true,
    isRequired: false,
    modules: [
      {
        id: `crypto-shred-fundamentals-${nanoid(8)}`,
        title: "Right to Erasure in Blockchain",
        description: "Understanding the tension between GDPR erasure and blockchain immutability",
        content: `# Right to Erasure in Blockchain Context

## The Challenge
Blockchain's core feature - immutability - conflicts with GDPR's right to erasure (Article 17).

### Blockchain Characteristics
- Distributed ledger replicated across nodes
- Cryptographic linking of blocks
- Append-only structure
- Consensus-based validation
- No central authority for deletion

### GDPR Requirements
- Erasure "without undue delay"
- Applies to controller and processors
- Must inform other controllers
- Must communicate to data subject

## When Does Right to Erasure Apply?
The right applies when:
1. Data no longer necessary for original purpose
2. Consent withdrawn
3. Data subject objects (no overriding legitimate grounds)
4. Unlawful processing
5. Legal obligation to erase
6. Child's consent in information society services

## When Erasure May Be Refused
Erasure can be refused for:
- Freedom of expression
- Legal obligations requiring retention
- Public health
- Archiving, research, statistics
- Legal claims

## The Solution: Crypto-Shredding
Crypto-shredding provides "effective erasure" by destroying the encryption keys that protect personal data, rendering the encrypted data permanently inaccessible.`,
        duration: 25,
        order: 1,
        isRequired: true,
        category: "Technical Privacy",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "What is the core tension between blockchain and GDPR?",
            options: [
              { id: "a", text: "Blockchain is too slow for GDPR compliance" },
              { id: "b", text: "Blockchain immutability vs. right to erasure" },
              { id: "c", text: "GDPR prohibits all blockchain use" },
              { id: "d", text: "Blockchain is too expensive" },
            ],
            correctOptionId: "b",
            explanation:
              "The fundamental tension is between blockchain's immutability and GDPR's right to erasure, which requires personal data to be erased upon request.",
          },
          {
            question: "What is crypto-shredding?",
            options: [
              { id: "a", text: "Deleting cryptocurrency wallets" },
              { id: "b", text: "Destroying encryption keys to render encrypted data inaccessible" },
              { id: "c", text: "Removing blockchain nodes" },
              { id: "d", text: "Burning physical hardware" },
            ],
            correctOptionId: "b",
            explanation:
              "Crypto-shredding destroys the encryption keys that protect personal data, rendering the encrypted data permanently inaccessible and achieving effective erasure.",
          },
          {
            question: "When can the right to erasure be refused?",
            options: [
              { id: "a", text: "Never - it is an absolute right" },
              { id: "b", text: "When the controller doesn't want to delete data" },
              { id: "c", text: "For legal obligations, legal claims, or public interest" },
              { id: "d", text: "Only during business hours" },
            ],
            correctOptionId: "c",
            explanation:
              "The right to erasure can be refused for specific grounds including legal obligations, public health, archiving/research, and establishment/defense of legal claims.",
          },
        ],
      },
      {
        id: `crypto-shred-implementation-${nanoid(8)}`,
        title: "Crypto-Shredding Implementation",
        description: "Technical implementation of crypto-shredding solutions",
        content: `# Crypto-Shredding Implementation

## Architecture Overview

### Key Management System (KMS)
- Generate unique encryption keys per data subject
- Secure key storage (HSM recommended)
- Key lifecycle management
- Access control for key operations

### Data Encryption Layer
- Encrypt personal data before storage
- Use individual keys per data subject
- Separate keys for different data categories
- Strong encryption algorithms (AES-256)

### Key Destruction Process
- Irreversible key deletion
- Multiple destruction verification
- Audit trail generation
- Certificate of destruction

## Implementation Steps

### 1. Data Classification
- Identify personal data elements
- Map data to data subjects
- Categorize by sensitivity
- Document data flows

### 2. Encryption Strategy
- Define key per data subject/entity
- Choose encryption approach (field-level, record-level)
- Design key hierarchy
- Plan key rotation

### 3. Key Storage
- Hardware Security Module (HSM)
- Key isolation between tenants
- Backup and recovery procedures
- Geographic distribution

### 4. Destruction Workflow
- DSAR validation process
- Key lookup and verification
- Destruction execution
- Audit logging
- Confirmation to data subject

## Technical Considerations
- Key derivation from master keys
- Handling shared data (multiple subjects)
- Performance impact of encryption
- Backup/archive handling`,
        duration: 35,
        order: 2,
        isRequired: true,
        category: "Technical Privacy",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "What type of system is recommended for secure encryption key storage?",
            options: [
              { id: "a", text: "Local text files" },
              { id: "b", text: "Hardware Security Module (HSM)" },
              { id: "c", text: "Public cloud storage" },
              { id: "d", text: "Email attachments" },
            ],
            correctOptionId: "b",
            explanation:
              "Hardware Security Modules (HSMs) are recommended for secure key storage as they provide tamper-resistant, certified key management.",
          },
          {
            question:
              "What encryption algorithm strength is recommended for crypto-shredding implementations?",
            options: [
              { id: "a", text: "DES (56-bit)" },
              { id: "b", text: "AES-128" },
              { id: "c", text: "AES-256" },
              { id: "d", text: "No encryption needed" },
            ],
            correctOptionId: "c",
            explanation:
              "AES-256 is the recommended encryption standard for crypto-shredding implementations, providing strong security for personal data protection.",
          },
          {
            question: "What must be generated after crypto-shredding completion?",
            options: [
              { id: "a", text: "New encryption keys" },
              { id: "b", text: "Audit trail and certificate of destruction" },
              { id: "c", text: "Backup copies of the data" },
              { id: "d", text: "Public announcement" },
            ],
            correctOptionId: "b",
            explanation:
              "After crypto-shredding, an audit trail must be generated along with a certificate of destruction to document compliance with the erasure request.",
          },
        ],
      },
      {
        id: `crypto-shred-verification-${nanoid(8)}`,
        title: "Verification & Compliance Evidence",
        description: "Demonstrating effective erasure and maintaining compliance evidence",
        content: `# Verification & Compliance Evidence

## Proving Effective Erasure

### What Constitutes Effective Erasure?
Regulators accept that data is effectively erased when:
- It cannot be recovered with reasonable effort
- No practical means to access the data exists
- Reconstruction is mathematically infeasible

### Crypto-Shredding Acceptance
EDPB and national DPAs have acknowledged crypto-shredding as a valid erasure method when:
- Strong encryption is used
- Key destruction is verifiable
- No key copies exist
- Process is documented

## Evidence Collection

### Certificate of Destruction
Document including:
- Data subject identifier
- Date and time of key destruction
- Systems affected
- Verification method
- Authorized personnel signatures

### Audit Trail Requirements
- DSAR receipt timestamp
- Identity verification record
- Key lookup evidence
- Destruction execution log
- System confirmations
- Quality assurance check

### Technical Verification
- HSM destruction logs
- Key status queries
- Data access attempt tests
- Backup verification

## Compliance Documentation

### Policy Documentation
- Crypto-shredding policy
- Key management procedures
- DSAR processing procedures
- Retention schedules

### Process Records
- Data flow diagrams
- Encryption architecture
- Key lifecycle documentation
- Testing results

## Audit Preparedness
- Regular internal audits
- Third-party verification
- Penetration testing of destroyed data
- Documentation reviews`,
        duration: 30,
        order: 3,
        isRequired: true,
        category: "Technical Privacy",
        difficulty: "advanced",
        certificationAvailable: true,
        questions: [
          {
            question: "When do regulators accept that data has been effectively erased?",
            options: [
              { id: "a", text: "Only when the blockchain is deleted" },
              { id: "b", text: "When data cannot be recovered with reasonable effort" },
              { id: "c", text: "When any employee says it's deleted" },
              { id: "d", text: "Never - blockchain data can never be erased" },
            ],
            correctOptionId: "b",
            explanation:
              "Regulators accept effective erasure when data cannot be recovered with reasonable effort, no practical means to access exists, and reconstruction is mathematically infeasible.",
          },
          {
            question: "What must a Certificate of Destruction include?",
            options: [
              { id: "a", text: "Only the deletion date" },
              {
                id: "b",
                text: "Data subject ID, date/time, systems affected, verification method, and signatures",
              },
              { id: "c", text: "The original data that was deleted" },
              { id: "d", text: "No documentation is required" },
            ],
            correctOptionId: "b",
            explanation:
              "A Certificate of Destruction must include data subject identifier, date/time of key destruction, systems affected, verification method, and authorized personnel signatures.",
          },
          {
            question: "What type of verification can prove destroyed data is inaccessible?",
            options: [
              { id: "a", text: "User survey" },
              { id: "b", text: "Penetration testing of destroyed data access" },
              { id: "c", text: "Marketing review" },
              { id: "d", text: "No verification is possible" },
            ],
            correctOptionId: "b",
            explanation:
              "Penetration testing can verify that destroyed data is truly inaccessible, providing technical evidence of effective erasure.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 8: Travel Rule Compliance
  // ============================================
  {
    title: "Travel Rule Compliance",
    description:
      "Complete training on FATF Travel Rule implementation for virtual asset service providers, covering originator/beneficiary information requirements and technical solutions.",
    category: "AML/CFT Compliance",
    difficultyLevel: "intermediate",
    durationMinutes: 90,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `travel-rule-overview-${nanoid(8)}`,
        title: "FATF Travel Rule Overview",
        description: "Understanding the Travel Rule requirements for virtual assets",
        content: `# FATF Travel Rule Overview

## What is the Travel Rule?
The Travel Rule (FATF Recommendation 16) requires Virtual Asset Service Providers (VASPs) to exchange originator and beneficiary information for virtual asset transfers.

## Why the Travel Rule?
1. Combat money laundering and terrorist financing
2. Enhance transparency in VA transactions
3. Enable regulatory oversight
4. Level playing field with traditional finance

## FATF Recommendations
- **R.15**: Countries should require VASPs to be licensed/registered
- **R.16**: VASPs must obtain, hold, and transmit originator/beneficiary information

## Information Requirements

### Originator Information
- Name
- Account number (wallet address)
- Physical address OR national identity number OR customer ID OR date/place of birth

### Beneficiary Information
- Name
- Account number (wallet address)

## Threshold Triggers
Different jurisdictions apply varying thresholds:
- FATF: 1,000 USD/EUR equivalent
- EU (TFR): No threshold (all transactions)
- US (FinCEN): $3,000
- Singapore: S$1,500

## Implementation Timeline
Most major jurisdictions now require Travel Rule compliance for VASPs.`,
        duration: 25,
        order: 1,
        isRequired: true,
        category: "AML/CFT Compliance",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "What FATF Recommendation establishes the Travel Rule for virtual assets?",
            options: [
              { id: "a", text: "Recommendation 10" },
              { id: "b", text: "Recommendation 14" },
              { id: "c", text: "Recommendation 16" },
              { id: "d", text: "Recommendation 25" },
            ],
            correctOptionId: "c",
            explanation:
              "FATF Recommendation 16 establishes the Travel Rule, requiring VASPs to obtain, hold, and transmit originator and beneficiary information.",
          },
          {
            question: "Which jurisdiction has NO threshold for Travel Rule application?",
            options: [
              { id: "a", text: "United States" },
              { id: "b", text: "European Union (TFR)" },
              { id: "c", text: "Singapore" },
              { id: "d", text: "Japan" },
            ],
            correctOptionId: "b",
            explanation:
              "The EU's Transfer of Funds Regulation (TFR) applies the Travel Rule to all crypto transfers regardless of amount, with no de minimis threshold.",
          },
          {
            question: "What is the primary purpose of the Travel Rule?",
            options: [
              { id: "a", text: "Increase transaction fees" },
              { id: "b", text: "Combat money laundering and terrorist financing" },
              { id: "c", text: "Slow down blockchain transactions" },
              { id: "d", text: "Promote specific cryptocurrencies" },
            ],
            correctOptionId: "b",
            explanation:
              "The Travel Rule's primary purpose is to combat money laundering and terrorist financing by ensuring transparency in virtual asset transfers.",
          },
        ],
      },
      {
        id: `travel-rule-technical-${nanoid(8)}`,
        title: "Technical Implementation",
        description: "Technical solutions and protocols for Travel Rule compliance",
        content: `# Technical Implementation Solutions

## Travel Rule Protocol Landscape

### TRISA (Travel Rule Information Sharing Architecture)
- Open-source protocol
- Certificate-based identity verification
- Peer-to-peer secure messaging
- Global directory of compliant VASPs

### OpenVASP
- Open protocol specification
- Session-based messaging
- Host metadata discovery
- Standardized message formats

### Sygna Bridge
- Commercial solution
- RESTful API integration
- Multi-jurisdiction support
- Built-in compliance checks

### Notabene
- Commercial Travel Rule network
- Self-hosted or SaaS options
- Transaction-level compliance
- Analytics and reporting

## Technical Components

### 1. VASP Identification
- LEI (Legal Entity Identifier)
- Jurisdiction-specific identifiers
- Certificate-based authentication
- Directory lookups

### 2. Secure Messaging
- End-to-end encryption
- Message integrity verification
- Non-repudiation
- Audit trail

### 3. Data Standards
- IVMS 101 (interVASP Messaging Standard)
- Standardized data fields
- Jurisdictional extensions
- Cross-protocol compatibility

## Integration Considerations
- API integration with core systems
- Wallet screening integration
- Sanctions screening coordination
- Transaction workflow modification`,
        duration: 30,
        order: 2,
        isRequired: true,
        category: "AML/CFT Compliance",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "What is IVMS 101?",
            options: [
              { id: "a", text: "A cryptocurrency" },
              { id: "b", text: "An interVASP Messaging Standard for Travel Rule data" },
              { id: "c", text: "A hardware wallet" },
              { id: "d", text: "A blockchain consensus mechanism" },
            ],
            correctOptionId: "b",
            explanation:
              "IVMS 101 (interVASP Messaging Standard 101) is the standardized data format for Travel Rule information exchange between VASPs.",
          },
          {
            question: "Which of the following is an open-source Travel Rule protocol?",
            options: [
              { id: "a", text: "TRISA" },
              { id: "b", text: "SWIFT" },
              { id: "c", text: "VISA" },
              { id: "d", text: "ACH" },
            ],
            correctOptionId: "a",
            explanation:
              "TRISA (Travel Rule Information Sharing Architecture) is an open-source protocol for Travel Rule compliance with certificate-based identity verification.",
          },
          {
            question: "What type of identifier is recommended for VASP identification?",
            options: [
              { id: "a", text: "Social media handle" },
              { id: "b", text: "Legal Entity Identifier (LEI)" },
              { id: "c", text: "Employee badge number" },
              { id: "d", text: "Personal email address" },
            ],
            correctOptionId: "b",
            explanation:
              "The Legal Entity Identifier (LEI) is the recommended identifier for VASPs, providing a standardized global identification system.",
          },
        ],
      },
      {
        id: `travel-rule-operational-${nanoid(8)}`,
        title: "Operational Procedures",
        description: "Day-to-day operational procedures for Travel Rule compliance",
        content: `# Operational Procedures

## Transaction Workflow

### Outgoing Transfers
1. Collect originator information
2. Collect beneficiary information
3. Screen against sanctions lists
4. Identify counterparty VASP
5. Transmit Travel Rule data
6. Receive confirmation
7. Execute transfer
8. Record keeping

### Incoming Transfers
1. Receive Travel Rule data
2. Validate data completeness
3. Screen originator against sanctions
4. Verify reasonableness of data
5. Accept or reject transfer
6. Record keeping

## Handling Unhosted Wallets
When counterparty is not a VASP:

### Originating VASP Obligations
- Collect all required information
- Enhanced due diligence for large transfers
- Document beneficial ownership if applicable
- Risk-based approach

### Beneficiary VASP Obligations
- May request information from customer
- Enhanced scrutiny for large incoming transfers
- Consider transaction blocking if insufficient info

## Exception Handling

### Missing Information
- Request information from counterparty
- Set time limits for response
- Reject or block if not provided
- Document all attempts

### Counterparty Not Found
- Check multiple directories
- Manual counterparty identification
- Consider transaction risk
- Enhanced due diligence

## Record Keeping
Retain for minimum 5 years:
- All originator/beneficiary information
- Transaction details
- Communications with counterparty VASPs
- Screening results
- Decisions and rationale`,
        duration: 35,
        order: 3,
        isRequired: true,
        category: "AML/CFT Compliance",
        difficulty: "intermediate",
        certificationAvailable: true,
        questions: [
          {
            question:
              "What is the first step when processing an outgoing transfer under the Travel Rule?",
            options: [
              { id: "a", text: "Execute the transfer immediately" },
              { id: "b", text: "Collect originator information" },
              { id: "c", text: "Notify the regulator" },
              { id: "d", text: "Post on social media" },
            ],
            correctOptionId: "b",
            explanation:
              "The first step for outgoing transfers is collecting originator information, followed by beneficiary information, screening, and data transmission.",
          },
          {
            question: "How long must Travel Rule records be retained?",
            options: [
              { id: "a", text: "1 year" },
              { id: "b", text: "3 years" },
              { id: "c", text: "Minimum 5 years" },
              { id: "d", text: "Records are not required" },
            ],
            correctOptionId: "c",
            explanation:
              "Travel Rule records must be retained for a minimum of 5 years, including all transaction details, communications, and screening results.",
          },
          {
            question: "What should happen if a counterparty VASP cannot be identified?",
            options: [
              { id: "a", text: "Proceed with the transaction anyway" },
              { id: "b", text: "Enhanced due diligence and risk-based decision" },
              { id: "c", text: "Automatic approval" },
              { id: "d", text: "Report to media" },
            ],
            correctOptionId: "b",
            explanation:
              "When a counterparty VASP cannot be identified, enhanced due diligence should be performed and a risk-based decision made on whether to proceed.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 9: Annual Compliance Refresher
  // ============================================
  {
    title: "Annual Privacy Compliance Refresher",
    description:
      "Mandatory annual training covering key privacy principles, data handling practices, and security awareness for all employees.",
    category: "Required Training",
    difficultyLevel: "beginner",
    durationMinutes: 45,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `annual-privacy-basics-${nanoid(8)}`,
        title: "Privacy Fundamentals Refresher",
        description: "Quick review of essential privacy principles and your responsibilities",
        content: `# Privacy Fundamentals Refresher

## Why Privacy Matters
Privacy protection is:
- A fundamental human right
- A legal requirement
- Essential for customer trust
- Core to our business values

## Your Privacy Responsibilities
Every employee must:
1. Only access data you need for your job
2. Never share passwords or access credentials
3. Report suspected data incidents immediately
4. Follow data handling procedures
5. Complete required training on time

## Key Privacy Principles (Refresher)
1. **Collect only what's needed** - Minimum necessary data
2. **Use data only for stated purposes** - Don't repurpose
3. **Keep data accurate** - Update when needed
4. **Protect data security** - Follow security policies
5. **Retain only as needed** - Delete when no longer needed

## Data Subject Rights
Individuals have the right to:
- Access their personal data
- Correct inaccurate data
- Request deletion (in certain cases)
- Object to processing
- Receive their data in portable format

## What is Personal Data?
Any information relating to an identified or identifiable person:
- Names and contact information
- Financial data and transaction history
- IP addresses and device identifiers
- Wallet addresses when linked to identity
- Behavioral and preference data`,
        duration: 15,
        order: 1,
        isRequired: true,
        category: "Required Training",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question: "How should you handle data you don't need for your job?",
            options: [
              { id: "a", text: "Access it anyway for future reference" },
              { id: "b", text: "Don't access it - only access data needed for your role" },
              { id: "c", text: "Share it with colleagues who might need it" },
              { id: "d", text: "Download it for personal use" },
            ],
            correctOptionId: "b",
            explanation:
              "You should only access data that is necessary for your job function. Accessing unnecessary data violates privacy principles and policies.",
          },
          {
            question: "What should you do if you suspect a data incident?",
            options: [
              { id: "a", text: "Wait to see if it resolves itself" },
              { id: "b", text: "Report it immediately to your manager or security team" },
              { id: "c", text: "Try to fix it yourself without telling anyone" },
              { id: "d", text: "Post about it on social media" },
            ],
            correctOptionId: "b",
            explanation:
              "All suspected data incidents must be reported immediately to enable quick response and minimize potential harm.",
          },
          {
            question: "Is a wallet address personal data under GDPR?",
            options: [
              { id: "a", text: "Never" },
              { id: "b", text: "Always" },
              { id: "c", text: "When it can be linked to an identified individual" },
              { id: "d", text: "Only for Bitcoin wallets" },
            ],
            correctOptionId: "c",
            explanation:
              "A wallet address becomes personal data when it can be linked to an identified or identifiable individual, either by the controller or with additional information.",
          },
        ],
      },
      {
        id: `annual-security-${nanoid(8)}`,
        title: "Security Awareness Essentials",
        description: "Essential security practices to protect personal data",
        content: `# Security Awareness Essentials

## Password Security
- Use strong, unique passwords (12+ characters)
- Enable multi-factor authentication (MFA)
- Never share passwords
- Use a password manager
- Report any suspected compromise

## Phishing Awareness
How to spot phishing:
- Unexpected emails requesting action
- Sense of urgency or threats
- Suspicious sender addresses
- Unusual requests for information
- Strange links or attachments

What to do:
- Don't click suspicious links
- Don't download unexpected attachments
- Report to IT security
- When in doubt, verify through official channels

## Secure Data Handling
- Encrypt sensitive files
- Use approved file sharing tools
- Lock your workstation when away
- Use secure print for sensitive documents
- Clear desk policy

## Mobile and Remote Work
- Use VPN when on public networks
- Don't use personal devices for work data (unless approved)
- Secure home Wi-Fi with strong password
- Be aware of shoulder surfing
- Keep devices updated

## Physical Security
- Wear your badge visibly
- Don't hold doors for strangers
- Report unauthorized persons
- Secure documents in locked cabinets
- Shred sensitive documents`,
        duration: 15,
        order: 2,
        isRequired: true,
        category: "Required Training",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question: "Which of the following is a sign of a phishing email?",
            options: [
              { id: "a", text: "Comes from a colleague you work with daily" },
              { id: "b", text: "Contains your company's official logo" },
              { id: "c", text: "Creates a sense of urgency with threatening language" },
              { id: "d", text: "Is about an expected meeting" },
            ],
            correctOptionId: "c",
            explanation:
              "Phishing emails often create artificial urgency or use threats to pressure you into taking immediate action without thinking carefully.",
          },
          {
            question: "What should you do before using public Wi-Fi for work?",
            options: [
              { id: "a", text: "Nothing special, just connect" },
              { id: "b", text: "Connect to the company VPN first" },
              { id: "c", text: "Ask others if it's safe" },
              { id: "d", text: "Only use it after midnight" },
            ],
            correctOptionId: "b",
            explanation:
              "Always use the company VPN when connecting to public Wi-Fi networks to encrypt your traffic and protect sensitive data.",
          },
          {
            question: "What is the minimum recommended password length?",
            options: [
              { id: "a", text: "6 characters" },
              { id: "b", text: "8 characters" },
              { id: "c", text: "12+ characters" },
              { id: "d", text: "4 characters" },
            ],
            correctOptionId: "c",
            explanation:
              "Strong passwords should be at least 12 characters long, combining letters, numbers, and special characters.",
          },
        ],
      },
      {
        id: `annual-incident-reporting-${nanoid(8)}`,
        title: "Incident Reporting Procedures",
        description: "How to recognize and report privacy and security incidents",
        content: `# Incident Reporting Procedures

## What is a Reportable Incident?
Any event that may involve:
- Unauthorized access to personal data
- Loss or theft of devices containing data
- Accidental disclosure of information
- Suspicious system activity
- Phishing or social engineering attempts
- Policy violations

## Examples of Reportable Events
- Sending an email to wrong recipient
- Lost or stolen laptop/phone
- Suspicious login attempts
- Receiving customer data you shouldn't have
- Clicking on a suspicious link
- Finding unsecured sensitive documents
- Colleague sharing their password

## How to Report

### Immediate Actions
1. Stop what you're doing
2. Don't try to cover it up
3. Preserve any evidence
4. Report immediately

### Reporting Channels
- Email: security@company.com
- Phone: Security Hotline (24/7)
- Slack: #security-incidents
- Manager escalation

## What Happens Next
1. Incident team acknowledges report
2. Initial assessment conducted
3. Containment measures implemented
4. Investigation completed
5. You may be asked for more information
6. Lessons learned shared (without blame)

## Remember
- Early reporting minimizes damage
- Honest reporting is never punished
- Your vigilance protects everyone
- Better to over-report than under-report`,
        duration: 15,
        order: 3,
        isRequired: true,
        category: "Required Training",
        difficulty: "beginner",
        certificationAvailable: true,
        questions: [
          {
            question:
              "You accidentally sent an email with customer data to the wrong person. What should you do?",
            options: [
              { id: "a", text: "Delete the email and hope no one notices" },
              { id: "b", text: "Ask the recipient to delete it and move on" },
              { id: "c", text: "Report it immediately through official channels" },
              { id: "d", text: "Wait until your annual review to mention it" },
            ],
            correctOptionId: "c",
            explanation:
              "All incidents, including accidental disclosures, must be reported immediately. Early reporting allows proper assessment and minimizes potential harm.",
          },
          {
            question: "Which of the following should be reported as a potential incident?",
            options: [
              { id: "a", text: "Receiving a work email from your manager" },
              { id: "b", text: "Finding unsecured sensitive documents in a public area" },
              { id: "c", text: "Completing your work on time" },
              { id: "d", text: "Updating your password as scheduled" },
            ],
            correctOptionId: "b",
            explanation:
              "Finding unsecured sensitive documents in a public area is a potential security incident that should be reported immediately.",
          },
          {
            question: "What is the correct attitude toward incident reporting?",
            options: [
              { id: "a", text: "Only report major incidents" },
              { id: "b", text: "Better to over-report than under-report" },
              { id: "c", text: "Wait until you're certain it's an incident" },
              { id: "d", text: "Let IT handle everything on their own" },
            ],
            correctOptionId: "b",
            explanation:
              "It's always better to over-report than under-report. Early and honest reporting is essential for effective incident response.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course 10: Blockchain Analytics & Compliance
  // ============================================
  {
    title: "Blockchain Analytics & Compliance",
    description:
      "Advanced training on blockchain analytics tools, transaction monitoring, and compliance investigation techniques for crypto compliance professionals.",
    category: "Crypto Compliance",
    difficultyLevel: "advanced",
    durationMinutes: 120,
    certificationAvailable: true,
    isRequired: false,
    modules: [
      {
        id: `blockchain-analytics-intro-${nanoid(8)}`,
        title: "Introduction to Blockchain Analytics",
        description: "Understanding blockchain analysis fundamentals and compliance applications",
        content: `# Introduction to Blockchain Analytics

## What is Blockchain Analytics?
Blockchain analytics involves examining blockchain data to:
- Trace transaction flows
- Identify wallet ownership
- Detect suspicious patterns
- Support compliance and investigations
- Generate regulatory reports

## Why Analytics Matters for Compliance
- AML/CFT obligations require transaction monitoring
- Sanctions screening needs address analysis
- Regulatory reporting requires traceability
- Investigations need evidence collection

## Key Concepts

### Address Clustering
Grouping addresses likely controlled by same entity:
- Common input heuristic (spent together = same owner)
- Change address identification
- Behavioral analysis

### Transaction Graph Analysis
Mapping relationships between addresses/wallets:
- Visualizing fund flows
- Identifying hops and layers
- Detecting mixing patterns

### Risk Scoring
Assigning risk levels to addresses based on:
- Connection to known illicit addresses
- Exposure to high-risk services
- Transaction pattern analysis
- Jurisdictional factors

## Major Analytics Providers
- Chainalysis
- Elliptic
- CipherTrace (Mastercard)
- TRM Labs
- Crystal Blockchain`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Crypto Compliance",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "What is address clustering in blockchain analytics?",
            options: [
              { id: "a", text: "Creating new wallet addresses" },
              { id: "b", text: "Grouping addresses likely controlled by the same entity" },
              { id: "c", text: "Deleting unused addresses" },
              { id: "d", text: "Encrypting address data" },
            ],
            correctOptionId: "b",
            explanation:
              "Address clustering groups together addresses that are likely controlled by the same entity, using heuristics like common input spending patterns.",
          },
          {
            question: "What is the 'common input heuristic' used for?",
            options: [
              { id: "a", text: "Generating new addresses" },
              { id: "b", text: "Identifying addresses that are likely owned by the same entity" },
              { id: "c", text: "Mining cryptocurrency" },
              { id: "d", text: "Creating smart contracts" },
            ],
            correctOptionId: "b",
            explanation:
              "The common input heuristic assumes that addresses used as inputs in the same transaction are likely controlled by the same entity.",
          },
          {
            question: "Which factor is NOT typically used in blockchain risk scoring?",
            options: [
              { id: "a", text: "Connection to known illicit addresses" },
              { id: "b", text: "Exposure to high-risk services" },
              { id: "c", text: "Token price performance" },
              { id: "d", text: "Jurisdictional factors" },
            ],
            correctOptionId: "c",
            explanation:
              "Token price performance is not a compliance risk factor. Risk scoring focuses on illicit connections, high-risk services, patterns, and jurisdictions.",
          },
        ],
      },
      {
        id: `blockchain-monitoring-${nanoid(8)}`,
        title: "Transaction Monitoring",
        description: "Setting up and managing blockchain transaction monitoring programs",
        content: `# Transaction Monitoring for Blockchain

## Monitoring Program Components

### Real-Time Monitoring
- Screen incoming/outgoing transactions
- Flag high-risk addresses
- Alert on threshold breaches
- Sanctions screening integration

### Periodic Review
- Portfolio risk assessment
- Customer risk re-scoring
- Trend analysis
- Regulatory report generation

## Alert Types

### Risk-Based Alerts
- Direct exposure to sanctioned addresses
- Indirect exposure (1-2 hops)
- High-risk jurisdiction interactions
- Mixing service usage
- Darknet marketplace exposure

### Pattern-Based Alerts
- Unusual transaction velocity
- Structuring patterns
- Layering behavior
- Round number transactions
- Dormant account activation

### Threshold Alerts
- Large single transactions
- Aggregate daily/monthly limits
- Unusual size for customer profile

## Investigation Workflow
1. Alert triage and prioritization
2. Initial investigation (1st line)
3. Enhanced review (2nd line)
4. Case escalation if warranted
5. SAR/STR filing if required
6. Documentation and closure

## False Positive Management
- Tuning rules based on data
- Whitelisting known entities
- Machine learning for pattern refinement
- Regular rule review and optimization`,
        duration: 35,
        order: 2,
        isRequired: true,
        category: "Crypto Compliance",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "What is 'structuring' in the context of transaction monitoring?",
            options: [
              { id: "a", text: "Organizing transaction data in databases" },
              { id: "b", text: "Breaking transactions into smaller amounts to avoid thresholds" },
              { id: "c", text: "Building smart contracts" },
              { id: "d", text: "Creating new cryptocurrency protocols" },
            ],
            correctOptionId: "b",
            explanation:
              "Structuring refers to intentionally breaking up transactions into smaller amounts to avoid reporting thresholds or detection.",
          },
          {
            question: "What should happen when a high-risk alert is triggered?",
            options: [
              { id: "a", text: "Ignore it if it seems like a false positive" },
              {
                id: "b",
                text: "Follow the investigation workflow: triage, investigate, escalate if needed",
              },
              { id: "c", text: "Immediately block the customer" },
              { id: "d", text: "Post about it publicly" },
            ],
            correctOptionId: "b",
            explanation:
              "Alerts should follow a structured workflow: triage, initial investigation, enhanced review if needed, escalation, and proper documentation.",
          },
          {
            question: "What is 'indirect exposure' in blockchain risk assessment?",
            options: [
              { id: "a", text: "Using VPN to hide transactions" },
              { id: "b", text: "Being 1-2 hops away from a high-risk address" },
              { id: "c", text: "Having a private key" },
              { id: "d", text: "Mining cryptocurrency" },
            ],
            correctOptionId: "b",
            explanation:
              "Indirect exposure refers to being 1-2 hops (transactions) away from a known high-risk address, indicating potential connection through intermediaries.",
          },
        ],
      },
      {
        id: `blockchain-investigation-${nanoid(8)}`,
        title: "Investigation Techniques",
        description: "Advanced investigation techniques for crypto compliance cases",
        content: `# Investigation Techniques

## Evidence Collection

### On-Chain Evidence
- Transaction hashes and timestamps
- Wallet address histories
- Smart contract interactions
- Token transfers
- Cross-chain bridge activity

### Off-Chain Evidence
- KYC documentation
- Communication records
- Platform activity logs
- IP addresses and device data
- Customer statements

## Investigation Tools

### Graph Visualization
- Map transaction flows visually
- Identify clusters and patterns
- Trace funds through hops
- Highlight key addresses

### Temporal Analysis
- Transaction timing patterns
- Activity frequency changes
- Correlation with events
- Time zone indicators

### Cross-Chain Tracing
- Bridge transaction tracking
- Wrapped asset tracing
- DEX swap analysis
- Layer 2 activity

## Case Documentation

### Investigation Report Elements
- Case summary and background
- Methodology description
- Findings with supporting evidence
- Timeline of relevant events
- Conclusions and recommendations
- Evidence appendices

### Evidence Preservation
- Screenshot with metadata
- Transaction hash records
- Address snapshots
- Analytics tool exports
- Chain of custody documentation

## Regulatory Reporting
- SAR/STR preparation
- Supporting documentation
- Regulatory communication
- Follow-up inquiries`,
        duration: 35,
        order: 3,
        isRequired: true,
        category: "Crypto Compliance",
        difficulty: "advanced",
        certificationAvailable: false,
        questions: [
          {
            question: "What is cross-chain tracing?",
            options: [
              { id: "a", text: "Tracing transactions across different blockchain networks" },
              { id: "b", text: "Creating new blockchains" },
              { id: "c", text: "Mining on multiple chains simultaneously" },
              { id: "d", text: "Deleting transaction history" },
            ],
            correctOptionId: "a",
            explanation:
              "Cross-chain tracing involves following funds as they move across different blockchain networks through bridges, wrapped tokens, and DEX swaps.",
          },
          {
            question: "What must be included in an investigation report?",
            options: [
              { id: "a", text: "Only the conclusion" },
              {
                id: "b",
                text: "Case summary, methodology, findings with evidence, timeline, conclusions",
              },
              { id: "c", text: "Only transaction hashes" },
              { id: "d", text: "Customer complaints" },
            ],
            correctOptionId: "b",
            explanation:
              "Investigation reports should include case summary, methodology, findings with supporting evidence, timeline of events, conclusions, and evidence appendices.",
          },
          {
            question: "Why is temporal analysis useful in investigations?",
            options: [
              { id: "a", text: "It predicts future transactions" },
              {
                id: "b",
                text: "It reveals timing patterns, activity changes, and event correlations",
              },
              { id: "c", text: "It speeds up blockchain transactions" },
              { id: "d", text: "It encrypts transaction data" },
            ],
            correctOptionId: "b",
            explanation:
              "Temporal analysis reveals patterns in transaction timing, changes in activity frequency, correlations with external events, and potential time zone indicators.",
          },
        ],
      },
      {
        id: `blockchain-reporting-${nanoid(8)}`,
        title: "Regulatory Reporting",
        description:
          "Filing requirements and best practices for blockchain-related regulatory reports",
        content: `# Regulatory Reporting for Crypto

## Suspicious Activity Reports (SARs)

### When to File
File a SAR when there is suspicion of:
- Money laundering
- Terrorist financing
- Fraud
- Market manipulation
- Sanctions violations
- Other criminal activity

### Filing Thresholds
Vary by jurisdiction, but generally:
- No minimum for suspected terrorism financing
- Varies for other suspicious activity
- Transaction threshold often $5,000-$10,000

### SAR Contents
- Subject information
- Financial institution information
- Suspicious activity description
- Amount and dates
- Explanation of why suspicious
- Supporting evidence

## Currency Transaction Reports (CTRs)
Required for transactions over threshold:
- US: $10,000
- Different thresholds by jurisdiction
- Aggregate daily transactions

## Travel Rule Reporting
As covered in dedicated module:
- Originator/beneficiary information
- VASP identification
- Record keeping requirements

## Blockchain-Specific Considerations
- Include wallet addresses
- Reference transaction hashes
- Attach blockchain analytics reports
- Document on-chain evidence
- Explain crypto-specific patterns

## Best Practices
- File within regulatory deadlines
- Keep confidential (tipping off prohibited)
- Maintain filing records
- Quality over quantity
- Training on red flags`,
        duration: 20,
        order: 4,
        isRequired: true,
        category: "Crypto Compliance",
        difficulty: "advanced",
        certificationAvailable: true,
        questions: [
          {
            question: "What is 'tipping off' in the context of SAR filing?",
            options: [
              { id: "a", text: "Providing a gratuity to regulators" },
              { id: "b", text: "Informing a subject that a SAR has been filed about them" },
              { id: "c", text: "Filing multiple SARs" },
              { id: "d", text: "Using cryptocurrency for tips" },
            ],
            correctOptionId: "b",
            explanation:
              "Tipping off is illegally informing a subject that a SAR has been filed about them, which is prohibited as it could allow criminals to evade detection.",
          },
          {
            question:
              "What blockchain-specific information should be included in a crypto-related SAR?",
            options: [
              { id: "a", text: "Only the customer's name" },
              {
                id: "b",
                text: "Wallet addresses, transaction hashes, and blockchain analytics reports",
              },
              { id: "c", text: "Token prices" },
              { id: "d", text: "Mining pool information" },
            ],
            correctOptionId: "b",
            explanation:
              "Crypto-related SARs should include wallet addresses, transaction hashes, blockchain analytics reports, and documentation of on-chain evidence.",
          },
          {
            question:
              "Is there a minimum transaction amount for filing a SAR related to suspected terrorism financing?",
            options: [
              { id: "a", text: "Yes, $10,000" },
              { id: "b", text: "Yes, $5,000" },
              { id: "c", text: "No, there is no minimum" },
              { id: "d", text: "Yes, $25,000" },
            ],
            correctOptionId: "c",
            explanation:
              "There is typically no minimum transaction amount for filing a SAR related to suspected terrorism financing - any suspicious activity should be reported.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course: DEA Controlled Substance Compliance (Professional Services)
  // ============================================
  {
    title: "DEA Controlled Substance Compliance",
    description:
      "Comprehensive training on DEA regulations for controlled substances including recordkeeping, storage, disposal, and reporting requirements for veterinary and healthcare practices.",
    category: "Professional Services",
    difficultyLevel: "intermediate",
    durationMinutes: 120,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `dea-fundamentals-${nanoid(8)}`,
        title: "DEA Registration & Scheduling Fundamentals",
        description:
          "Understanding DEA registration requirements and controlled substance scheduling",
        content: `# DEA Registration & Scheduling Fundamentals

## DEA Registration Requirements
All practitioners who prescribe, administer, or dispense controlled substances must be registered with the DEA. This includes veterinarians who use controlled substances in their practice.

### Registration Categories
- **Practitioner (Schedule II-V)**: For prescribing and administering
- **Dispenser**: For pharmacies and dispensing practitioners
- **Researcher**: For Schedule I research activities

## Controlled Substance Schedules

### Schedule I
- High potential for abuse, no accepted medical use
- Examples: Heroin, LSD, Marijuana (federal)
- **Veterinary Note**: Not typically used in veterinary practice

### Schedule II
- High abuse potential with severe dependence liability
- Examples: Fentanyl, Ketamine, Hydromorphone, Pentobarbital
- **Veterinary Use**: Euthanasia solutions, surgical anesthesia

### Schedule III
- Moderate to low physical dependence risk
- Examples: Buprenorphine, Telazol (tiletamine/zolazepam)
- **Veterinary Use**: Sedation, analgesia

### Schedule IV
- Low abuse potential
- Examples: Butorphanol, Phenobarbital, Diazepam
- **Veterinary Use**: Sedation, seizure control, analgesia

### Schedule V
- Lowest abuse potential
- Examples: Pregabalin, some cough preparations
- **Veterinary Use**: Pain management, anxiety

## State vs. Federal Requirements
- DEA registration is federal, but states may have additional requirements
- Many states require separate controlled substance licenses
- State PDMP reporting is mandatory in most jurisdictions`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Professional Services",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question:
              "Which schedule contains substances with no accepted medical use and high abuse potential?",
            options: [
              { id: "a", text: "Schedule I" },
              { id: "b", text: "Schedule II" },
              { id: "c", text: "Schedule III" },
              { id: "d", text: "Schedule V" },
            ],
            correctOptionId: "a",
            explanation:
              "Schedule I substances have high abuse potential and no currently accepted medical use in treatment in the United States.",
          },
          {
            question: "Ketamine is classified under which DEA Schedule?",
            options: [
              { id: "a", text: "Schedule I" },
              { id: "b", text: "Schedule II" },
              { id: "c", text: "Schedule III" },
              { id: "d", text: "Schedule IV" },
            ],
            correctOptionId: "c",
            explanation:
              "Ketamine is classified as a Schedule III controlled substance due to its moderate potential for abuse.",
          },
          {
            question: "Which of the following is TRUE about DEA registration?",
            options: [
              {
                id: "a",
                text: "State licenses alone are sufficient for prescribing controlled substances",
              },
              { id: "b", text: "DEA registration must be renewed every 5 years" },
              { id: "c", text: "DEA registration exempts practitioners from state requirements" },
              { id: "d", text: "DEA registration is only required for Schedule II substances" },
            ],
            correctOptionId: "b",
            explanation:
              "DEA registrations must be renewed every three years. Practitioners must also comply with separate state requirements.",
          },
        ],
      },
      {
        id: `dea-recordkeeping-${nanoid(8)}`,
        title: "Controlled Substance Recordkeeping",
        description:
          "Proper documentation, logs, and inventory management for controlled substances",
        content: `# Controlled Substance Recordkeeping

## Federal Recordkeeping Requirements (21 CFR 1304)

### Running Balance Logs
All controlled substances must be tracked with a perpetual inventory showing:
- Date of transaction
- Drug name, form, and strength
- Quantity received or dispensed
- Running balance after each transaction
- Patient/client identification
- Authorizing practitioner

### Biennial Inventory Requirements
- Complete inventory required every two years
- Must include all Schedule II-V substances
- Count quantities on hand
- Note any discrepancies immediately

### Daily Reconciliation Best Practices
1. Count Schedule II substances at end of each day
2. Compare actual count to running log balance
3. Document any discrepancies
4. Investigate variances immediately

## Container Tracking System

### Opened vs. Unopened Containers
- **Unopened**: Track lot number, expiration date, quantity
- **Opened**: Track open date, user, running volume/count

### Multi-Dose Vial Management
- Document date opened
- Record each withdrawal with remaining volume
- Track expiration per manufacturer guidelines (typically 28 days after opening for injectables)

## Waste Documentation

### Witnessed Waste Requirements
- Schedule II waste MUST be witnessed by second authorized person
- Document: Date, time, amount wasted, reason, witness signature
- Both parties sign waste log entry
- Some states require video recording

### Disposal Methods
- DEA-authorized reverse distributors
- DEA-registered collection sites
- Law enforcement take-back programs
- On-site destruction with DEA Form 41 approval

## Record Retention
- **Federal**: Minimum 2 years
- **Most States**: 5-7 years (check your state)
- Keep records readily available for DEA inspection`,
        duration: 35,
        order: 2,
        isRequired: true,
        category: "Professional Services",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "How often must a complete controlled substance inventory be conducted?",
            options: [
              { id: "a", text: "Monthly" },
              { id: "b", text: "Annually" },
              { id: "c", text: "Every two years (biennially)" },
              { id: "d", text: "Every five years" },
            ],
            correctOptionId: "c",
            explanation:
              "Federal regulations require a complete biennial (every two years) inventory of all controlled substances.",
          },
          {
            question: "What is required when wasting a Schedule II controlled substance?",
            options: [
              { id: "a", text: "No documentation required" },
              { id: "b", text: "Only the person wasting needs to sign" },
              { id: "c", text: "A witness must be present and both parties must sign" },
              { id: "d", text: "Only the DEA needs to be notified" },
            ],
            correctOptionId: "c",
            explanation:
              "Schedule II waste must be witnessed by a second authorized person, with both parties signing the waste log.",
          },
          {
            question:
              "What is the federal minimum record retention period for controlled substance logs?",
            options: [
              { id: "a", text: "1 year" },
              { id: "b", text: "2 years" },
              { id: "c", text: "5 years" },
              { id: "d", text: "7 years" },
            ],
            correctOptionId: "b",
            explanation:
              "Federal minimum is 2 years, but many states require longer retention periods (5-7 years).",
          },
        ],
      },
      {
        id: `dea-storage-security-${nanoid(8)}`,
        title: "Storage & Security Requirements",
        description:
          "Physical security, access controls, and storage requirements for controlled substances",
        content: `# Storage & Security Requirements

## Physical Security Standards (21 CFR 1301.71-76)

### Schedule I and II Storage
- Must be stored in a substantially constructed steel cabinet or safe
- Safe must be bolted to floor or wall
- Cannot be a household-type safe or lock box
- Alternative: DEA-approved vault

### Schedule III-V Storage
- May be stored in a locked cabinet or locked room
- Less stringent than Schedule II requirements
- Best practice: Store all controlled substances securely together

### Key Control
- Limited number of authorized personnel
- Keys must not be left in locks
- Document who has access
- Change combinations when personnel change

## Access Control

### Authorized Personnel Registry
- Maintain list of all personnel authorized to access controlled substances
- Include: Name, title, signature, access level
- Update when personnel changes occur
- DEA requires this documentation during inspections

### Dual Access for Schedule II
- Best practice: Two-person rule for accessing Schedule II
- One person opens, second verifies
- Creates natural witness for transactions

## Loss & Theft Reporting

### DEA Form 106 Requirements
- Report theft or significant loss to DEA within one business day
- Complete DEA Form 106 (Report of Theft or Loss)
- Also report to local law enforcement
- Document steps taken to prevent future incidents

### Breakage vs. Loss
- Breakage with witnessed cleanup: Document in waste log
- Missing inventory without explanation: Treat as potential theft/diversion
- Always investigate discrepancies

## Diversion Prevention

### Red Flags to Watch
- Unexplained inventory discrepancies
- Requests for controlled substances for "personal use"
- Reluctance to work with witnesses
- Patterns of wasted medications
- Unauthorized access attempts

### Response Protocol
- Document concerns immediately
- Report to compliance officer/manager
- Preserve evidence
- May require DEA and law enforcement notification`,
        duration: 30,
        order: 3,
        isRequired: true,
        category: "Professional Services",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "Where must Schedule II controlled substances be stored?",
            options: [
              { id: "a", text: "Any locked cabinet" },
              { id: "b", text: "A substantially constructed steel safe bolted to floor or wall" },
              { id: "c", text: "The practitioner's office desk" },
              { id: "d", text: "Any room with a door that locks" },
            ],
            correctOptionId: "b",
            explanation:
              "Schedule I and II substances require storage in a substantially constructed steel cabinet or safe that is bolted to the floor or wall.",
          },
          {
            question:
              "Within what timeframe must theft or significant loss be reported to the DEA?",
            options: [
              { id: "a", text: "Within 24 hours" },
              { id: "b", text: "Within one business day" },
              { id: "c", text: "Within one week" },
              { id: "d", text: "At the next biennial inventory" },
            ],
            correctOptionId: "b",
            explanation:
              "Theft or significant loss must be reported to the DEA within one business day of discovery.",
          },
          {
            question: "Which form is used to report theft or loss of controlled substances?",
            options: [
              { id: "a", text: "DEA Form 41" },
              { id: "b", text: "DEA Form 222" },
              { id: "c", text: "DEA Form 106" },
              { id: "d", text: "DEA Form 224" },
            ],
            correctOptionId: "c",
            explanation:
              "DEA Form 106 is the official form for reporting theft or significant loss of controlled substances.",
          },
        ],
      },
      {
        id: `dea-pdmp-${nanoid(8)}`,
        title: "PDMP Reporting & Compliance",
        description: "State Prescription Drug Monitoring Program requirements and integration",
        content: `# PDMP Reporting & Compliance

## What is a PDMP?
Prescription Drug Monitoring Programs (PDMPs) are state-run databases that track controlled substance prescriptions to prevent misuse, addiction, and diversion.

### Key Facts
- All 50 states plus DC, Puerto Rico, and Guam have PDMPs
- Most states mandate prescriber and dispenser enrollment
- Query requirements vary by state
- Data sharing through PMP InterConnect

## Prescriber Obligations

### Mandatory Query Requirements (Varies by State)
- **Before prescribing**: Many states require PDMP query before initial prescription
- **Periodic checks**: Some require checks at regular intervals for ongoing treatment
- **Threshold triggers**: Query required when exceeding certain dosages/durations

### Data to Report
- Patient identification
- Drug name, strength, quantity, days supply
- Prescriber DEA number
- Dispenser information
- Date dispensed

## Veterinary PDMP Considerations

### Client Identification
- Human PDMPs track human patients
- For veterinary controlled substances, report client (owner) information
- Some states have specific veterinary exemptions
- Check your state's veterinary board requirements

### Species-Specific Reporting
- Document species, approximate weight
- Flag when dispensing for exotic or large animal use
- Different thresholds may apply

## Integration & Automation

### EHR/Practice Management Integration
- Many systems offer direct PDMP integration
- Reduces manual reporting burden
- Real-time verification available in some states

### Compliance Dashboard Features
- Track query compliance rates
- Monitor reporting deadlines
- Flag patients with concerning patterns
- Generate audit-ready reports

## State-Specific Requirements

### Example Requirements
- **Texas**: Query within 24 hours of prescribing opioids >7 days
- **California**: Query before prescribing Schedule II-IV
- **Florida**: Query before prescribing Schedule II-III
- **New York**: Query every time before prescribing controlled substances

### Veterinary Exemptions
- Some states exempt veterinarians from query requirements
- Reporting obligations usually still apply
- Confirm exemptions with your state board`,
        duration: 25,
        order: 4,
        isRequired: true,
        category: "Professional Services",
        difficulty: "intermediate",
        certificationAvailable: false,
        questions: [
          {
            question: "What is the primary purpose of a PDMP?",
            options: [
              { id: "a", text: "To track drug manufacturer profits" },
              { id: "b", text: "To prevent controlled substance misuse, addiction, and diversion" },
              { id: "c", text: "To regulate drug pricing" },
              { id: "d", text: "To replace DEA oversight" },
            ],
            correctOptionId: "b",
            explanation:
              "PDMPs are designed to prevent controlled substance misuse, addiction, and diversion by tracking prescriptions.",
          },
          {
            question: "How many US states have operational PDMPs?",
            options: [
              { id: "a", text: "25 states" },
              { id: "b", text: "38 states" },
              { id: "c", text: "All 50 states" },
              { id: "d", text: "No states have PDMPs" },
            ],
            correctOptionId: "c",
            explanation: "All 50 states plus DC, Puerto Rico, and Guam have operational PDMPs.",
          },
          {
            question:
              "For veterinary controlled substance prescriptions, whose information is typically reported to the PDMP?",
            options: [
              { id: "a", text: "The animal patient's name" },
              { id: "b", text: "The client (owner) information" },
              { id: "c", text: "Only the prescriber information" },
              { id: "d", text: "Veterinary prescriptions are not reported to PDMPs" },
            ],
            correctOptionId: "b",
            explanation:
              "Since human PDMPs track human patients, veterinary controlled substances are reported using the client (owner) information.",
          },
        ],
      },
    ],
  },

  // ============================================
  // Course: Veterinary-Client-Patient Relationship (VCPR)
  // ============================================
  {
    title: "VCPR & Veterinary Privacy Compliance",
    description:
      "Understanding the Veterinary-Client-Patient Relationship requirements, client record privacy, consent management, and state licensing obligations for veterinary practices.",
    category: "Professional Services",
    difficultyLevel: "beginner",
    durationMinutes: 90,
    certificationAvailable: true,
    isRequired: true,
    modules: [
      {
        id: `vcpr-fundamentals-${nanoid(8)}`,
        title: "VCPR Fundamentals",
        description: "Understanding the legal basis for the veterinary-client-patient relationship",
        content: `# VCPR Fundamentals

## What is VCPR?
The Veterinary-Client-Patient Relationship (VCPR) is the legal and ethical foundation for veterinary care. It establishes the requirements that must be met before a veterinarian can examine, diagnose, treat, or prescribe for an animal.

## AVMA VCPR Standards

A valid VCPR exists when:

### 1. The Veterinarian Has Assumed Responsibility
- Agreed to make clinical judgments about the animal's health
- Client has agreed to follow instructions
- Veterinarian is available for follow-up

### 2. Sufficient Knowledge of the Animal
- In-person examination within appropriate timeframe
- Medically appropriate and timely visits
- General knowledge of species being treated

### 3. The Veterinarian is Readily Available
- Available for follow-up care
- Can provide emergency guidance
- Maintains oversight of any prescribed treatment

## State Variations

### In-Person Exam Requirements
- **Most states**: Require physical examination to establish VCPR
- **Telemedicine states**: Some allow virtual initial consultations
- **Food animal exemptions**: Some states have agricultural exemptions

### VCPR Duration
- Varies by state (typically 6-12 months)
- More stringent for controlled substances
- Client expectations should be documented

## Documentation Requirements

### Minimum Record Elements
- Client identification (name, address, contact)
- Patient identification (name, species, breed, age, sex)
- Date of examination
- Chief complaint/reason for visit
- Physical exam findings
- Diagnosis and prognosis
- Treatment prescribed
- Medications dispensed (with lot numbers for controlled substances)
- Client communication notes

### VCPR Attestation
- Many practices document VCPR establishment in records
- Required before prescribing via telemedicine in some states
- Protects practice in case of audit

## Controlled Substance Prescribing

### VCPR Required
- Cannot prescribe controlled substances without valid VCPR
- In-person exam typically required for initial controlled substance prescription
- Document VCPR status in patient record`,
        duration: 30,
        order: 1,
        isRequired: true,
        category: "Professional Services",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question: "Which of the following is NOT a requirement for a valid VCPR?",
            options: [
              {
                id: "a",
                text: "The veterinarian has assumed responsibility for clinical judgments",
              },
              { id: "b", text: "The veterinarian has sufficient knowledge of the animal" },
              { id: "c", text: "The client has paid all outstanding bills" },
              { id: "d", text: "The veterinarian is readily available for follow-up" },
            ],
            correctOptionId: "c",
            explanation:
              "Payment status is not a requirement for VCPR. The three elements are: assumed responsibility, sufficient knowledge, and availability for follow-up.",
          },
          {
            question: "Can controlled substances be prescribed without a valid VCPR?",
            options: [
              { id: "a", text: "Yes, in emergency situations only" },
              { id: "b", text: "Yes, for Schedule IV and V only" },
              { id: "c", text: "No, VCPR is required before prescribing controlled substances" },
              { id: "d", text: "Only if the client signs a waiver" },
            ],
            correctOptionId: "c",
            explanation:
              "A valid VCPR must be established before prescribing any controlled substances to ensure proper patient care.",
          },
        ],
      },
      {
        id: `veterinary-privacy-${nanoid(8)}`,
        title: "Client Record Privacy & Retention",
        description:
          "Privacy obligations and record retention requirements for veterinary practices",
        content: `# Client Record Privacy & Retention

## Privacy Considerations

### Client Data Types
- **Personal Information**: Name, address, phone, email
- **Financial Data**: Payment information, credit history
- **Medical History**: Pet health records, treatments, medications
- **Communication Records**: Emails, texts, phone call notes

### Privacy Best Practices
- Limit access to client data on need-to-know basis
- Secure physical records in locked cabinets
- Use encrypted digital systems
- Train staff on confidentiality
- Dispose of records securely

## Consent Management

### Types of Consent
- **Treatment consent**: Authorization for procedures
- **Anesthesia consent**: Specific risks acknowledgment
- **Surgical consent**: Detailed procedure consent
- **Communication consent**: Marketing, reminders
- **Data sharing consent**: Third-party labs, referrals

### Consent Documentation
- Written consent preferred for major procedures
- Verbal consent acceptable for minor treatments (document in record)
- Witness signature for high-risk procedures
- Client signature with date

## Record Retention Requirements

### State Requirements (Examples)
| State | Minimum Retention |
|-------|-------------------|
| Texas | 5 years |
| California | 3 years (adult), minor patient age + 1 year |
| Florida | 5 years |
| New York | 6 years |
| Pennsylvania | 4 years |

### Best Practices
- Keep records minimum 7 years (covers most states)
- Retain indefinitely for ongoing patients
- Archive digitally when storage is limited
- Document destruction in archival log

## Data Subject Rights

### Client Rights to Request
- Access to their records (copy of records)
- Correction of errors
- Transfer to another practice
- In some jurisdictions: Deletion (with limitations)

### Response Requirements
- Respond within reasonable timeframe
- May charge reasonable copy fees
- Cannot withhold records for unpaid bills in most states
- Document all requests and responses`,
        duration: 30,
        order: 2,
        isRequired: true,
        category: "Professional Services",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question: "Which is considered a best practice for veterinary record retention?",
            options: [
              { id: "a", text: "Keep records for 1 year" },
              { id: "b", text: "Keep records for 3 years" },
              { id: "c", text: "Keep records minimum 7 years" },
              { id: "d", text: "Delete records immediately after patient passes" },
            ],
            correctOptionId: "c",
            explanation:
              "Keeping records for a minimum of 7 years is the best practice as it exceeds most state requirements.",
          },
          {
            question:
              "Can a veterinary practice withhold records from a client because of unpaid bills?",
            options: [
              { id: "a", text: "Yes, in all states" },
              { id: "b", text: "No, in most states records cannot be withheld for unpaid bills" },
              { id: "c", text: "Only for bills over $500" },
              { id: "d", text: "Only for controlled substance records" },
            ],
            correctOptionId: "b",
            explanation:
              "Most states prohibit withholding medical records due to unpaid bills as it may compromise patient care.",
          },
        ],
      },
      {
        id: `state-licensing-${nanoid(8)}`,
        title: "State Licensing & CE Requirements",
        description:
          "Understanding state veterinary board requirements and continuing education obligations",
        content: `# State Licensing & CE Requirements

## State Veterinary Licensing

### License Types
- **DVM/VMD License**: Required for veterinarians
- **RVT/CVT/LVT License**: Required for veterinary technicians
- **VACSP License**: Veterinary Aide Certified for Substance Protocol
- **Facility License**: Some states require practice permits

### Renewal Cycles
- Most states: 1-2 year renewal cycle
- Must maintain active status for controlled substance prescribing
- Lapsed licenses = cannot practice

## Continuing Education Requirements

### State Requirements Vary

| State | DVM Hours | RVT Hours | Cycle |
|-------|-----------|-----------|-------|
| Texas | 20 | 10 | 2 years |
| California | 36 | 20 | 2 years |
| Florida | 30 | 20 | 2 years |
| New York | 45 | 24 | 3 years |
| Pennsylvania | 30 | 16 | 2 years |

### Mandatory Topics
Some states require specific topics:
- Pain management/controlled substances
- Jurisprudence/ethics
- Infectious disease
- Opioid education

### AAVSB RACE Approval
- Registry of Approved Continuing Education
- Standardized approval across states
- Verify CE provider is RACE-approved

## License Compliance Dashboard

### Track These Items
- License expiration dates
- CE credits completed vs. required
- Renewal application deadlines
- DEA registration renewal
- Facility permit renewal

### Best Practices
- Set calendar reminders 90 days before expiration
- Keep CE certificates in central location
- Verify CE credits transfer to your state
- Complete required hours before deadline

## Interstate Practice

### Multiple State Licenses
- Must hold license in each state where practicing
- Telemedicine may require license in client's state
- Locum tenens work requires state licensing

### License Verification
- Use state board websites for verification
- Document verified licenses for new hires
- Re-verify annually`,
        duration: 30,
        order: 3,
        isRequired: true,
        category: "Professional Services",
        difficulty: "beginner",
        certificationAvailable: false,
        questions: [
          {
            question: "What does AAVSB RACE stand for?",
            options: [
              {
                id: "a",
                text: "American Association of Veterinary State Boards Registry of Approved Continuing Education",
              },
              {
                id: "b",
                text: "American Animal Veterinary Science Board Registry And Continuing Education",
              },
              {
                id: "c",
                text: "Animal and Veterinary Service Bureau Resource for Approved Course Evaluation",
              },
              {
                id: "d",
                text: "American Association of Veterinary Standards Board Registered and Certified Experts",
              },
            ],
            correctOptionId: "a",
            explanation:
              "AAVSB RACE is the American Association of Veterinary State Boards Registry of Approved Continuing Education.",
          },
          {
            question: "What happens if a veterinary license lapses?",
            options: [
              { id: "a", text: "Nothing, there is a grace period" },
              { id: "b", text: "The veterinarian cannot legally practice" },
              { id: "c", text: "They can still prescribe non-controlled substances" },
              { id: "d", text: "Only an administrative fee is required" },
            ],
            correctOptionId: "b",
            explanation:
              "A lapsed license means the veterinarian cannot legally practice until the license is renewed or reinstated.",
          },
        ],
      },
    ],
  },
];

export async function seedTrainingCenter() {
  logger.info("🎓 Seeding Training Center data...");

  try {
    let modulesCreated = 0;
    let questionsCreated = 0;

    for (const course of trainingCourses) {
      logger.info(`  📚 Creating course: ${course.title}`);

      for (const moduleData of course.modules) {
        const module = await db
          .insert(trainingModules)
          .values({
            id: moduleData.id,
            title: moduleData.title,
            description: moduleData.description,
            content: moduleData.content,
            duration: moduleData.duration,
            order: moduleData.order,
            isRequired: moduleData.isRequired,
          })
          .onConflictDoNothing()
          .returning();

        if (module.length > 0) {
          modulesCreated++;

          for (let i = 0; i < moduleData.questions.length; i++) {
            const q = moduleData.questions[i];
            await db
              .insert(trainingQuestions)
              .values({
                id: `${moduleData.id}-q${i + 1}`,
                moduleId: moduleData.id,
                question: q.question,
                options: q.options,
                correctOptionId: q.correctOptionId,
                explanation: q.explanation,
                order: i + 1,
              })
              .onConflictDoNothing();
            questionsCreated++;
          }
        }
      }
    }

    logger.info(`✅ Training Center seeded successfully!`);
    logger.info(`
Summary:
- ${trainingCourses.length} courses configured
- ${modulesCreated} modules created
- ${questionsCreated} quiz questions created

Courses:
${trainingCourses.map((c) => `  • ${c.title} (${c.modules.length} modules, ${c.durationMinutes} min)`).join("\n")}
`);

    return {
      success: true,
      coursesConfigured: trainingCourses.length,
      modulesCreated,
      questionsCreated,
    };
  } catch (error) {
    logger.error("❌ Error seeding Training Center:", error);
    throw error;
  }
}
