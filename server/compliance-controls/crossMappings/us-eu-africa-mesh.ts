import type { CrossMapping } from "../types";

export const US_EU_AFRICA_MESH_MAPPINGS: CrossMapping[] = [
  // Mauritius VAITOS <-> MiCA (primary Africa→EU bridge)
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-001",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art59.1",
    mappingStrength: "strong",
    notes: "Mauritius FSC VASP licence is the gateway to MiCA Article 60 third-country recognition",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-003",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art62.1",
    mappingStrength: "strong",
    notes: "Mauritius capital adequacy aligns with MiCA Article 62 prudential requirements",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-005",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art66.1",
    mappingStrength: "strong",
    notes: "VAITOS custody controls mirror MiCA Article 66 safekeeping requirements",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-006",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art79.1",
    mappingStrength: "strong",
    notes: "VAITOS ICT controls align with MiCA Article 79 and DORA principles",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-007",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art63.1",
    mappingStrength: "strong",
    notes: "VAITOS governance requirements mirror MiCA Article 63",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-004",
    targetFramework: "AML-KYC",
    targetControlId: "AML-CDD-1",
    mappingStrength: "strong",
    notes: "VAITOS FIAMLA AML programme equivalent to FATF/MiCA AML requirements",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-011",
    targetFramework: "TravelRule",
    targetControlId: "TR-ORIG-1",
    mappingStrength: "strong",
    notes: "VAITOS Travel Rule (MUR 45k threshold) equivalent to FATF Recommendation 16",
  },

  // South Africa FSCA <-> MiCA (secondary Africa→EU bridge)
  {
    sourceFramework: "ZA-FSCA",
    sourceControlId: "za-fsca-001",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art59.1",
    mappingStrength: "moderate",
    notes: "FSCA FAIS Category I crypto licence supports MiCA Article 60 third-country application",
  },
  {
    sourceFramework: "ZA-FSCA",
    sourceControlId: "za-fsca-001",
    targetFramework: "MICA-TC",
    targetControlId: "MiCA-TC-Art60.3",
    mappingStrength: "strong",
    notes: "FSCA G20/FSB standing strengthens MiCA Article 60 equivalence assessment",
  },
  {
    sourceFramework: "ZA-FSCA",
    sourceControlId: "za-fsca-002",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art68.1",
    mappingStrength: "moderate",
    notes: "FSCA conduct standards broadly align with MiCA Article 68 conduct of business",
  },

  // MiCA Third-Country <-> MiCA Core (Article 60 pathway)
  {
    sourceFramework: "MICA-TC",
    sourceControlId: "MiCA-TC-Art60.1",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art59.1",
    mappingStrength: "strong",
    notes:
      "Third-country ESMA registration is the non-EU equivalent of MiCA Article 59 authorisation",
  },
  {
    sourceFramework: "MICA-TC",
    sourceControlId: "MiCA-TC-Art60.7",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art68.1",
    mappingStrength: "strong",
    notes: "Third-country CASPs must apply MiCA conduct standards to EU clients",
  },
  {
    sourceFramework: "MICA-TC",
    sourceControlId: "MiCA-TC-Art60.7",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art72.1",
    mappingStrength: "strong",
    notes: "Third-country CASPs must apply MiCA conflicts of interest rules to EU clients",
  },
  {
    sourceFramework: "MICA-TC",
    sourceControlId: "MiCA-TC-Art60.7",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art75.1",
    mappingStrength: "strong",
    notes: "Third-country CASPs must apply MiCA complaint handling to EU clients",
  },
  {
    sourceFramework: "MICA-TC",
    sourceControlId: "MiCA-TC-Art61.1",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art59.3",
    mappingStrength: "strong",
    notes: "EU passport (Article 61) extends authorisation scope across all 27 member states",
  },

  // US Regulatory <-> MiCA (US firms seeking EU market access)
  {
    sourceFramework: "US-FINCEN",
    sourceControlId: "FINCEN-AML-1",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art68.1",
    mappingStrength: "moderate",
    notes:
      "FinCEN AML programme partially satisfies MiCA AML conduct requirements — EU-side AML supplements needed",
  },
  {
    sourceFramework: "US-FINCEN",
    sourceControlId: "FINCEN-TR-1",
    targetFramework: "TravelRule",
    targetControlId: "TR-ORIG-1",
    mappingStrength: "strong",
    notes:
      "FinCEN Travel Rule ($3,000 threshold) aligns with FATF Recommendation 16 implemented in MiCA",
  },
  {
    sourceFramework: "US-GENIUS",
    sourceControlId: "GENIUS-RESERVE-1",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art62.1",
    mappingStrength: "moderate",
    notes:
      "GENIUS Act reserve requirements for stablecoin issuers partially align with MiCA Article 62 prudential safeguards for EMT/ART issuers",
  },
  {
    sourceFramework: "US-SEC",
    sourceControlId: "SEC-CUSTODY-1",
    targetFramework: "MiCA",
    targetControlId: "MiCA-Art66.1",
    mappingStrength: "moderate",
    notes:
      "SEC Rule 206(4)-2 custody requirements partially align with MiCA Article 66 safekeeping — key differences in segregation model",
  },

  // MiCA <-> FinCEN (EU firms entering US market)
  {
    sourceFramework: "MiCA",
    sourceControlId: "MiCA-Art68.1",
    targetFramework: "US-FINCEN",
    targetControlId: "FINCEN-AML-1",
    mappingStrength: "moderate",
    notes:
      "EU MiCA-licensed CASPs entering US market must layer FinCEN BSA/AML on top of existing MiCA AML programme",
  },
  {
    sourceFramework: "MiCA",
    sourceControlId: "MiCA-Art66.1",
    targetFramework: "US-OCC",
    targetControlId: "OCC-CUSTODY-1",
    mappingStrength: "moderate",
    notes: "MiCA Article 66 custody parallels OCC bank custody requirements for US operations",
  },

  // Mauritius VAITOS <-> Nigeria SEC VASP (African peer VASP equivalence)
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-004",
    targetFramework: "NG-SEC-VASP",
    targetControlId: "ng-vasp-004",
    mappingStrength: "strong",
    notes: "Both VAITOS and NG-SEC VASP require FATF-compliant AML/CFT programmes",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-011",
    targetFramework: "NG-SEC-VASP",
    targetControlId: "ng-vasp-005",
    mappingStrength: "strong",
    notes: "Both implement FATF Travel Rule; threshold differs (MUR 45k vs NGN equivalent)",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-005",
    targetFramework: "NG-SEC-VASP",
    targetControlId: "ng-vasp-008",
    mappingStrength: "strong",
    notes: "Both require client asset segregation and custody controls",
  },

  // Mauritius VAITOS <-> Kenya VASP (East-West Africa bridge)
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-004",
    targetFramework: "KE-VASP",
    targetControlId: "ke-vasp-005",
    mappingStrength: "strong",
    notes: "Both VAITOS and Kenya VASP require FATF-aligned AML/CFT with CDD/EDD",
  },
  {
    sourceFramework: "MU-VAITOS",
    sourceControlId: "MU-VAITOS-007",
    targetFramework: "KE-VASP",
    targetControlId: "ke-vasp-001",
    mappingStrength: "moderate",
    notes: "Both require governance structures with fit & proper leadership",
  },

  // Cross-border data bridge <-> GDPR
  {
    sourceFramework: "BRIDGE-DATA",
    sourceControlId: "BRIDGE-DATA-001",
    targetFramework: "GDPR",
    targetControlId: "GDPR-Art46-1",
    mappingStrength: "strong",
    notes: "EU→Mauritius transfers use adequacy decision instead of Article 46 SCCs",
  },
  {
    sourceFramework: "BRIDGE-DATA",
    sourceControlId: "BRIDGE-DATA-002",
    targetFramework: "GDPR",
    targetControlId: "GDPR-Art46-1",
    mappingStrength: "strong",
    notes: "EU→SA transfers require Article 46 SCCs (no adequacy decision)",
  },
  {
    sourceFramework: "BRIDGE-DATA",
    sourceControlId: "BRIDGE-DATA-002",
    targetFramework: "ZA-POPIA",
    targetControlId: "popia-010",
    mappingStrength: "strong",
    notes: "POPIA cross-border transfer restrictions mirror GDPR Article 46 requirements",
  },
  {
    sourceFramework: "BRIDGE-DATA",
    sourceControlId: "BRIDGE-DATA-003",
    targetFramework: "GDPR",
    targetControlId: "GDPR-Art46-1",
    mappingStrength: "strong",
    notes: "EU→US transfers require DPF certification or Article 46 SCCs",
  },
];
