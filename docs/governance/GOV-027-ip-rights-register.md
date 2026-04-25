# GOV-027: Intellectual Property Rights Register

| Field                        | Value                                 |
| ---------------------------- | ------------------------------------- |
| **Document ID**              | GOV-027                               |
| **Version**                  | 1.0                                   |
| **Classification**           | Internal                              |
| **Owner**                    | CEO / Founder                         |
| **Approver**                 | CEO / Founder                         |
| **Effective Date**           | February 6, 2026                      |
| **Next Review Date**         | August 6, 2026                        |
| **ISO 27001:2022 Reference** | A.5.32 - Intellectual property rights |

---

## 1. Purpose

This Intellectual Property (IP) Rights Register documents all intellectual property owned, used, or licensed by Halogate. It ensures IP rights are properly identified, protected, and managed throughout their lifecycle, and that Halogate complies with all applicable IP laws and license obligations.

## 2. Scope

This register covers:

- Proprietary source code and algorithms
- Brand assets and trademarks
- Documentation and content
- Open source software dependencies and their licenses
- Third-party intellectual property used under license
- Customer-generated content and data

## 3. IP Categories and Ownership

### 3.1 Halogate-Owned Intellectual Property

| IP ID      | Category     | Description                                                            | Owner         | Creation Date | Registration Status           | Protection Measures                       |
| ---------- | ------------ | ---------------------------------------------------------------------- | ------------- | ------------- | ----------------------------- | ----------------------------------------- |
| IP-OWN-001 | Source Code  | Halogate platform backend (Node.js/Express)                            | Halogate Inc. | 2025          | N/A (trade secret)            | Private GitHub repo, access controls, NDA |
| IP-OWN-002 | Source Code  | Halogate platform frontend (React)                                     | Halogate Inc. | 2025          | N/A (trade secret)            | Private GitHub repo, access controls, NDA |
| IP-OWN-003 | Algorithm    | Compliance scoring engine                                              | Halogate Inc. | 2025          | N/A (trade secret)            | Source code protection, limited access    |
| IP-OWN-004 | Algorithm    | Privacy Control Matrix mapping (2,016 controls across 68 frameworks)   | Halogate Inc. | 2025          | N/A (trade secret)            | Database protection, access controls      |
| IP-OWN-005 | Algorithm    | Chain Evidence Mesh cryptographic proof system                         | Halogate Inc. | 2025          | N/A (trade secret)            | Source code protection, limited access    |
| IP-OWN-006 | Algorithm    | Breach Sentinel monitoring engine                                      | Halogate Inc. | 2025          | N/A (trade secret)            | Source code protection, limited access    |
| IP-OWN-007 | Algorithm    | BYOK 3-point handshake key management protocol                         | Halogate Inc. | 2025          | N/A (trade secret)            | Source code protection, KMS integration   |
| IP-OWN-008 | Database     | Regulatory intelligence database (framework mappings, control content) | Halogate Inc. | 2025-2026     | N/A (trade secret)            | Database encryption, access controls      |
| IP-OWN-009 | Brand        | "Halogate" company name                                                | Halogate Inc. | 2025          | Trademark application pending | Domain registration, brand guidelines     |
| IP-OWN-010 | Brand        | Halogate logo and visual identity                                      | Halogate Inc. | 2025          | Copyright (automatic)         | Brand guidelines, usage controls          |
| IP-OWN-011 | Content      | Platform documentation (technical and user guides)                     | Halogate Inc. | 2025-2026     | Copyright (automatic)         | Repository access controls                |
| IP-OWN-012 | Content      | Marketing materials (website, blog, whitepapers)                       | Halogate Inc. | 2025-2026     | Copyright (automatic)         | Published with copyright notice           |
| IP-OWN-013 | Content      | Governance document templates (this document suite)                    | Halogate Inc. | 2025-2026     | Copyright (automatic)         | Repository access controls                |
| IP-OWN-014 | Architecture | Multi-tenant isolation architecture                                    | Halogate Inc. | 2025          | N/A (trade secret)            | Source code protection                    |
| IP-OWN-015 | Content      | Contract templates (DPA, SaaS agreements)                              | Halogate Inc. | 2025-2026     | Copyright (automatic)         | Access controls, legal review             |

### 3.2 IP Ownership Terms

**Employee and Contractor IP Assignment:**

- All IP created by employees or contractors in the course of their work for Halogate is assigned to Halogate Inc.
- IP assignment is established through employment terms (GOV-013) and contractor agreements (PPL-007)
- Assignment covers all work product: code, documentation, designs, inventions, and discoveries
- Pre-existing IP retained by the creator must be disclosed before engagement
- Any IP created using Halogate resources, time, or confidential information is Halogate's property

**Founder IP:**

- All platform IP created by founders is assigned to Halogate Inc.
- Founder IP assignment documented in company formation documents

## 4. Open Source Usage Register

### 4.1 Key Dependencies and License Types

The following are Halogate's significant open source dependencies. The complete list is maintained in `package.json` and `package-lock.json`.

| Package              | Version | License    | Category           | Usage                    | Compliance Notes                  |
| -------------------- | ------- | ---------- | ------------------ | ------------------------ | --------------------------------- |
| React                | 18.x    | MIT        | Frontend Framework | Core UI framework        | Permissive; attribution in bundle |
| Express              | 4.x     | MIT        | Backend Framework  | API server               | Permissive; attribution in bundle |
| Drizzle ORM          | Latest  | Apache 2.0 | Database ORM       | Database access layer    | Permissive; state changes noted   |
| TypeScript           | 5.x     | Apache 2.0 | Language           | Development language     | Dev dependency only               |
| TanStack React Query | 5.x     | MIT        | Data Fetching      | Frontend data management | Permissive                        |
| Tailwind CSS         | 3.x     | MIT        | Styling            | UI styling framework     | Permissive                        |
| Radix UI (shadcn)    | Various | MIT        | UI Components      | Component library        | Permissive                        |
| Wouter               | Latest  | ISC        | Routing            | Frontend routing         | Permissive                        |
| Zod                  | Latest  | MIT        | Validation         | Schema validation        | Permissive                        |
| Drizzle-Zod          | Latest  | MIT        | Schema Bridge      | ORM-to-validation bridge | Permissive                        |
| AWS SDK v3           | Latest  | Apache 2.0 | Cloud Integration  | AWS service access       | Permissive                        |
| Passport             | Latest  | MIT        | Authentication     | Auth middleware          | Permissive                        |
| Lucide React         | Latest  | ISC        | Icons              | UI icons                 | Permissive                        |
| PDFKit / jsPDF       | Latest  | MIT        | PDF Generation     | Report generation        | Permissive                        |
| date-fns             | Latest  | MIT        | Utilities          | Date formatting          | Permissive                        |

### 4.2 License Compatibility Matrix

| License Type   | Commercial Use | Modification | Distribution | Patent Grant | Copyleft         | Compatible          |
| -------------- | -------------- | ------------ | ------------ | ------------ | ---------------- | ------------------- |
| MIT            | Yes            | Yes          | Yes          | No           | No               | Yes                 |
| Apache 2.0     | Yes            | Yes          | Yes          | Yes          | No               | Yes                 |
| ISC            | Yes            | Yes          | Yes          | No           | No               | Yes                 |
| BSD 2/3-Clause | Yes            | Yes          | Yes          | No           | No               | Yes                 |
| GPL v2/v3      | Yes            | Yes          | Yes\*        | No/Yes       | Yes (Strong)     | **Review Required** |
| LGPL           | Yes            | Yes          | Yes          | No           | Yes (Weak)       | Conditional         |
| AGPL           | Yes            | Yes          | Yes\*        | Yes          | Yes (Network)    | **Not Permitted**   |
| MPL 2.0        | Yes            | Yes          | Yes          | Yes          | Yes (File-level) | Conditional         |

\*Conditions apply per license terms

### 4.3 Prohibited Licenses

The following license types are **not permitted** for use in the Halogate platform without explicit CEO and legal review:

- **AGPL (Affero GPL):** Network copyleft would require disclosing Halogate source code
- **SSPL (Server Side Public License):** Similar network copyleft concerns
- **GPL (any version) for linked libraries:** Copyleft could extend to proprietary code
- **Creative Commons Non-Commercial:** Incompatible with commercial SaaS use
- **Any "source available" license with use restrictions:** May conflict with SaaS model

### 4.4 License Compliance Procedures

| Step | Action                                   | Frequency                           | Responsible                                         |
| ---- | ---------------------------------------- | ----------------------------------- | --------------------------------------------------- |
| 1    | Scan all dependencies for license types  | Before each release + quarterly     | CTO (automated via `license-checker` or equivalent) |
| 2    | Review new dependencies before adding    | Before adding to package.json       | Developer adding dependency                         |
| 3    | Verify no prohibited licenses introduced | Before each release                 | CTO                                                 |
| 4    | Maintain attribution notices             | Updated with each dependency change | Automated (build process)                           |
| 5    | Review license compliance                | Semi-annually                       | CEO + CTO                                           |

**License Check Command:**

```bash
npx license-checker --summary
npx license-checker --failOn "AGPL-3.0;SSPL-1.0;GPL-3.0"
```

## 5. IP Protection Measures

### 5.1 Source Code Protection

| Measure            | Implementation                               | Enforcement                         |
| ------------------ | -------------------------------------------- | ----------------------------------- |
| Private Repository | GitHub private organization repository       | Access limited to team members only |
| Branch Protection  | Main branch requires PR review               | GitHub branch protection rules      |
| Access Controls    | Individual GitHub accounts with MFA          | Quarterly access review             |
| Code Review        | All changes reviewed by peer before merge    | Enforced via branch protection      |
| NDA Requirement    | All team members sign NDA before access      | Part of onboarding (GOV-014/016)    |
| Audit Logging      | Git history captures all changes with author | Immutable Git log                   |

### 5.2 Trade Secret Protection

| Secret                         | Protection Method                                 | Access Limited To |
| ------------------------------ | ------------------------------------------------- | ----------------- |
| Compliance scoring algorithms  | Embedded in source code (private repo)            | Development team  |
| Control matrix mappings        | Database with access controls + encrypted backups | Development team  |
| BYOK key management protocol   | Source code + AWS KMS integration                 | CTO               |
| Customer data processing logic | Source code (private repo)                        | Development team  |

### 5.3 Brand Protection

| Asset                             | Protection Method                        | Status              |
| --------------------------------- | ---------------------------------------- | ------------------- |
| "Halogate" name                   | Trademark registration                   | Application pending |
| Halogate logo                     | Copyright (automatic) + brand guidelines | Active              |
| Domain names (halogate.dev, etc.) | Domain registration                      | Active              |
| Social media handles              | Account registration                     | Active              |

### 5.4 NDA Requirements

NDAs are required for anyone with access to Halogate intellectual property:

| Party              | NDA Required Before                              | Template                                                               |
| ------------------ | ------------------------------------------------ | ---------------------------------------------------------------------- |
| Employees          | Access to source code or internal systems        | Employment agreement with IP assignment (GOV-013)                      |
| Contractors        | Access to source code, documentation, or systems | Contractor agreement with NDA (PPL-007) + standalone NDA (GOV-014/016) |
| Partners/Resellers | Access to platform documentation or APIs         | Partner agreement with confidentiality clauses                         |
| Customers          | N/A (access to their own data only)              | Customer agreement includes data processing terms                      |
| Investors/Advisors | Access to business strategy or technical details | Standard NDA before sharing materials                                  |

## 6. Third-Party IP Acknowledgments

### 6.1 Third-Party Services

| Service            | Provider            | IP Relationship                                       | License/Agreement       |
| ------------------ | ------------------- | ----------------------------------------------------- | ----------------------- |
| AWS Cloud Services | Amazon Web Services | Service provider; Halogate data remains Halogate's IP | AWS Customer Agreement  |
| Neon PostgreSQL    | Neon Inc.           | Service provider; Halogate data remains Halogate's IP | Neon Terms of Service   |
| Replit             | Replit Inc.         | Development platform; code remains Halogate's IP      | Replit Terms of Service |
| GitHub             | Microsoft/GitHub    | Code hosting; code remains Halogate's IP              | GitHub Terms of Service |
| OpenAI             | OpenAI Inc.         | AI service provider; outputs used within platform     | OpenAI Terms of Use     |

### 6.2 Regulatory Framework Content

| Content                     | Source                     | Usage Rights               | Notes                                                           |
| --------------------------- | -------------------------- | -------------------------- | --------------------------------------------------------------- |
| GDPR text                   | Official Journal of the EU | Public law - freely usable | Halogate's mapping and interpretation are proprietary           |
| ISO 27001/27701 standards   | ISO/IEC                    | Licensed for internal use  | Standard text not reproduced; controls mapped by Halogate       |
| SOC 2 criteria              | AICPA                      | Published criteria         | Halogate's implementation guidance is proprietary               |
| NIST frameworks             | NIST (US Government)       | Public domain              | Halogate's mapping and scoring are proprietary                  |
| Other regulatory frameworks | Various regulatory bodies  | Public law/regulation      | Halogate's interpretation, mapping, and tooling are proprietary |

**Important:** While regulatory text is generally publicly available, Halogate's interpretation, control mappings, scoring algorithms, and implementation guidance constitute proprietary intellectual property.

## 7. Customer-Generated Content

### 7.1 Ownership and Rights

| Content Type                           | Owner                                   | Halogate Rights                     | Customer Rights                                   |
| -------------------------------------- | --------------------------------------- | ----------------------------------- | ------------------------------------------------- |
| Customer organization data             | Customer (data controller)              | Process per DPA; no ownership claim | Full ownership; export anytime; delete on request |
| Compliance policies (customer-created) | Customer                                | Process and store per agreement     | Full ownership; export; modify                    |
| Audit trail data                       | Joint (customer data + Halogate system) | Retain for compliance obligations   | Access and export                                 |
| Custom control implementations         | Customer                                | Process per agreement               | Full ownership                                    |
| DSAR request/response data             | Customer (data controller)              | Process per DPA                     | Full ownership                                    |

### 7.2 Data Return and Deletion

Upon contract termination:

1. Customer data exported in standard format within 30 days
2. Customer data deleted from all systems within 90 days
3. Backup copies purged per retention schedule
4. Crypto-shredding applied where BYOK is used (keys destroyed, rendering data unrecoverable)
5. Certificate of destruction provided (per established destruction procedures)

## 8. Review Schedule

| Activity                     | Frequency                       | Next Due      | Owner |
| ---------------------------- | ------------------------------- | ------------- | ----- |
| Full IP register review      | Semi-annually                   | August 2026   | CEO   |
| Open source license scan     | Quarterly + before each release | May 2026      | CTO   |
| NDA status review            | Semi-annually                   | August 2026   | CEO   |
| Trademark status check       | Annually                        | February 2027 | CEO   |
| Third-party agreement review | Annually                        | February 2027 | CEO   |

## 9. Change Log

| Date             | Version | Change Description                  | Author        |
| ---------------- | ------- | ----------------------------------- | ------------- |
| February 6, 2026 | 1.0     | Initial IP rights register creation | CEO / Founder |

## 10. Related Documents

| Document                     | Reference         |
| ---------------------------- | ----------------- |
| Asset Register               | GOV-024           |
| Confidentiality/NDA Template | GOV-014/016       |
| Employment Security Terms    | GOV-013           |
| Contractor Security Policy   | PPL-007           |
| Data Classification Scheme   | GOV-024 Section 3 |

---

## 11. Approval and Signature

| Role                 | Name          | Signature         | Date             |
| -------------------- | ------------- | ----------------- | ---------------- |
| **Document Owner**   | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Approver**         | CEO / Founder | Geoffrey Madu Jr. | February 6, 2026 |
| **Technical Review** | CTO           | Geoffrey Madu Jr. | February 6, 2026 |

**Approval Statement:** I have reviewed this Intellectual Property Rights Register and confirm it accurately reflects Halogate's IP assets, open source usage, and protection measures. I authorize its implementation and commit to the review schedule defined herein.

**CEO Signature:** Geoffrey Madu Jr.

**Date:** February 6, 2026

---

_This document is classified as Internal and must not be shared outside of Halogate without explicit CEO approval. It contains details about Halogate's intellectual property portfolio and protection strategies._
