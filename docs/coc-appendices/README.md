# GDPR Article 40 Code of Conduct - Appendices

This directory contains the eight appendices referenced in the [GDPR Article 40 Code of Conduct for Blockchain Industry](../gdpr-article-40-code-of-conduct.md).

## Overview

These appendices provide detailed implementation guidance, templates, technical specifications, and assessment tools for organizations seeking to adhere to the Code of Conduct. Each appendix is designed to be a standalone resource while supporting the requirements outlined in the main Code document.

## Appendices

### [Appendix A: Glossary](./appendix-a-glossary.md) (30 KB)

**Purpose**: Comprehensive definitions of technical and legal terminology

Provides clear, standardized definitions for:

- Blockchain and distributed ledger technology terms
- Cryptographic concepts and techniques
- GDPR legal terminology
- Data protection principles and rights
- Cross-references to relevant GDPR Articles

**Primary Users**: All signatories, legal counsel, DPOs, technical teams

---

### [Appendix B: Compliance Self-Assessment Checklist](./appendix-b-compliance-self-assessment-checklist.md) (36 KB)

**Purpose**: Structured compliance readiness assessment

Contains:

- 45 assessment questions organized by Code section
- Mapping to mandatory vs. recommended requirements
- Evidence documentation requirements for each item
- Risk-level indicators
- Scoring methodology and compliance status determination

**Primary Users**: DPOs, compliance officers, organizations assessing Code adherence

**When to Use**: Pre-application assessment, annual self-assessment, gap analysis

---

### [Appendix C: Evidence Package Requirements](./appendix-c-evidence-package-requirements.md) (69 KB)

**Purpose**: Detailed documentation specifications for compliance demonstration

Covers:

- Evidence categories by Code requirement
- Document templates and formats
- Retention requirements
- Adequacy criteria for each evidence type
- Submission process to monitoring body
- Evidence package organization and indexing

**Primary Users**: DPOs preparing adherence applications, monitoring body auditors

**When to Use**: Initial adherence application, audit preparation, ongoing compliance documentation

---

### [Appendix D: Sample Privacy Notice Language](./appendix-d-sample-privacy-notice-language.md) (41 KB)

**Purpose**: Template privacy notices for blockchain data controllers

Provides:

- Complete privacy notice templates for different blockchain use cases
- Modular sections for Articles 13-14 compliance
- Blockchain-specific transparency language
- Data subject rights explanations adapted for immutable systems
- International transfer disclosures
- Sample notifications and communications

**Primary Users**: Legal teams, DPOs drafting privacy notices

**Use Cases**: Public blockchain applications, permissioned networks, smart contract platforms, identity systems, supply chain tracking

---

### [Appendix E: DPIA Template for Smart Contracts](./appendix-e-dpia-template-smart-contracts.md) (55 KB)

**Purpose**: Structured framework for conducting Data Protection Impact Assessments

Contains:

- Step-by-step DPIA completion instructions
- Smart contract-specific risk assessment criteria
- Privacy-by-design checklists for blockchain
- Risk mitigation measure catalog
- Residual risk assessment methodology
- DPO approval workflow
- Post-deployment monitoring procedures

**Primary Users**: DPOs, smart contract developers, project managers

**When to Use**: Before any smart contract deployment, significant upgrades, annual DPIA reviews

---

### [Appendix F: Crypto-Shredding Technical Specifications](./appendix-f-crypto-shredding-technical-spec.md) (55 KB)

**Purpose**: Technical implementation guide for encryption-based data deletion

Includes:

- Crypto-shredding architecture patterns
- Reference implementations (on-chain and hybrid approaches)
- Key management specifications
- Security requirements (encryption algorithms, key sizes)
- Deletion verification procedures
- Performance considerations
- Integration with erasure request workflows

**Primary Users**: Blockchain architects, cryptography engineers, security teams

**When to Use**: System design phase, implementing right to erasure, security audits

---

### [Appendix G: Transfer Impact Assessment Methodology](./appendix-g-transfer-impact-assessment.md) (30 KB)

**Purpose**: Comprehensive process for assessing international data transfers

Covers:

- Six-step TIA methodology (map, assess, analyze, identify measures, conclude, monitor)
- Destination country legal framework analysis
- Practical risk assessment procedures
- Supplementary measures catalog (technical and organizational)
- Blockchain-specific transfer challenges (global nodes, public data)
- TIA templates and reporting formats
- Ongoing monitoring requirements

**Primary Users**: DPOs, legal counsel, compliance officers

**When to Use**: Before transfers to non-adequate jurisdictions, when using SCCs, annual TIA reviews

---

### [Appendix H: Monitoring Body Selection Criteria](./appendix-h-monitoring-body-criteria.md) (41 KB)

**Purpose**: Requirements for Article 41 monitoring body accreditation

Details:

- Article 41 legal requirements
- Accreditation criteria (independence, expertise, procedures, resources)
- Organizational governance requirements
- Technical and data protection expertise standards
- Operational procedures (applications, audits, complaints, enforcement)
- Five-phase selection process
- Fee structure principles
- Ongoing CNIL oversight mechanisms

**Primary Users**: Code steering committee, monitoring body candidates, CNIL

**When to Use**: Monitoring body selection process, accreditation applications, oversight reviews

---

## Document Status

**Version**: 1.0
**Date**: January 2026
**Status**: Supporting documentation for Code submission to CNIL
**Next Review**: January 2027

## Usage Notes

### For Code Signatories

1. Start with **Appendix B** (Self-Assessment Checklist) to assess compliance readiness
2. Use **Appendix C** (Evidence Package) to prepare your adherence application
3. Implement **Appendix D** (Privacy Notices) for transparency obligations
4. Apply **Appendix E** (DPIA Template) before deploying smart contracts
5. Implement **Appendix F** (Crypto-Shredding) for erasure capabilities
6. Use **Appendix G** (TIA Methodology) for international transfers
7. Reference **Appendix A** (Glossary) for terminology clarification

### For DPOs and Compliance Officers

- **Pre-Application**: Appendices A, B, C (assess feasibility)
- **Application Preparation**: Appendices C, D, E, G (prepare evidence)
- **Implementation**: Appendices D, E, F, G (operational compliance)
- **Ongoing Compliance**: Appendices B, E, G (annual reviews)

### For Technical Teams

- **Architecture Design**: Appendices E, F (privacy-by-design)
- **Implementation**: Appendix F (crypto-shredding specs)
- **Security Audits**: Appendices E, F (technical controls)
- **Monitoring**: Appendices E, G (ongoing verification)

### For Monitoring Body

- **Signatory Assessment**: Appendices B, C (application review)
- **Audits**: All appendices (compliance verification)
- **Guidance**: Appendices A, D, E, F, G (advising signatories)

## Integration with Main Code

These appendices are normative references within the main Code of Conduct. Where the Code states requirements (e.g., "conduct DPIA per Appendix E"), the procedures and specifications in the referenced appendix are mandatory for Code adherence.

### Mandatory vs. Recommended

- **Mandatory**: Appendices B, C, E, F, G (when applicable to processing activities)
- **Strongly Recommended**: Appendix D (privacy notice templates)
- **Reference**: Appendix A (glossary)
- **Governance**: Appendix H (for Code steering committee and CNIL)

## Maintenance and Updates

**Ownership**: Code of Conduct Steering Committee
**Review Cycle**: Annual review of all appendices
**Amendment Process**: See main Code Section 9.3 (Revision Process)

**Update Triggers**:

- New EDPB guidance or CJEU case law
- CNIL feedback or requirements
- Technological developments in blockchain/cryptography
- Signatory feedback and practical experience
- Monitoring body recommendations

**Version Control**: Each appendix maintains independent version control while referencing the main Code version.

## Related Resources

- **Main Code Document**: [`docs/gdpr-article-40-code-of-conduct.md`](../gdpr-article-40-code-of-conduct.md)
- **EDPB Guidelines**: [Article 40 and 41 GDPR](https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-12019-codes-conduct-and-monitoring-bodies_en)
- **CNIL Guidance**: [Codes of Conduct](https://www.cnil.fr/en/codes-conduct)
- **Halogate Project**: Contact coc@halogate.io

## Contributing

For questions, clarifications, or suggestions regarding these appendices:

1. Contact the Code steering committee: coc@halogate.io
2. Submit feedback through monitoring body (once Code is approved)
3. Participate in annual consultation periods

---

**Document Control**

| Metadata        | Value                                                |
| --------------- | ---------------------------------------------------- |
| Directory       | docs/coc-appendices/                                 |
| Total Documents | 8 appendices + 1 README                              |
| Total Size      | ~357 KB                                              |
| Language        | English                                              |
| Format          | Markdown (CommonMark)                                |
| License         | [Specify license - e.g., CC BY 4.0 for public parts] |

---

_This README was last updated: January 17, 2026_
