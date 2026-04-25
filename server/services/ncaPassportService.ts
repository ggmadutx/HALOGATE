import { storage } from "../storage";
import type {
  NcaPassportApplication,
  InsertNcaPassportApplication,
  NcaPassportNotification,
  InsertNcaPassportNotification,
  NcaRequirement,
  InsertNcaRequirement,
} from "@shared/schema";

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

interface ProcessingEstimate {
  estimatedDays: number;
  breakdown: Array<{
    ncaCode: string;
    country: string;
    processingDays: number;
  }>;
  totalHostNcas: number;
}

interface PassportDashboard {
  totalApplications: number;
  byStatus: Record<string, number>;
  activePassports: number;
  pendingNotifications: number;
  upcomingExpirations: Array<{
    applicationId: string;
    passportNumber: string | null;
    expiryDate: Date | null;
    daysRemaining: number;
  }>;
  coverageByCountry: Array<{
    country: string;
    countryCode: string;
    status: string;
  }>;
}

export const EU_NCA_SEED_DATA: InsertNcaRequirement[] = [
  {
    ncaCode: "BAFIN",
    ncaName: "Federal Financial Supervisory Authority",
    country: "Germany",
    countryCode: "DE",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Proof of Capital",
      "Fit & Proper Documentation",
    ],
    fees: { application: 25000, annual: 15000 },
    contactEmail: "crypto@bafin.de",
    website: "https://www.bafin.de",
    submissionMethod: "portal",
    submissionPortalUrl: "https://portal.mvp.bafin.de/",
    submissionInstructions: [
      "Register for BaFin MVP Portal account at portal.mvp.bafin.de",
      "Complete organizational identification and authentication",
      "Navigate to 'Crypto-Assets' > 'MiCA Applications'",
      "Upload all required documents in PDF format",
      "Submit application fee via bank transfer to BaFin",
      "Receive confirmation email with reference number",
      "Monitor portal for status updates and information requests",
    ],
    acceptedFormats: ["PDF", "XML", "XBRL", "ZIP"],
    oamCode: "DE_BUNDESANZEIGER",
    oamName: "Bundesanzeiger Verlag",
    oamSubmissionUrl: "https://publikations-plattform.de/esef/",
  },
  {
    ncaCode: "AMF",
    ncaName: "Autorite des Marches Financiers",
    country: "France",
    countryCode: "FR",
    processingDays: 120,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Governance Structure",
    ],
    fees: { application: 30000, annual: 20000 },
    contactEmail: "contact@amf-france.org",
    website: "https://www.amf-france.org",
    submissionMethod: "portal",
    submissionPortalUrl: "https://geco.amf-france.org/",
    submissionInstructions: [
      "Create professional account on GECO platform",
      "Complete entity registration with SIREN number",
      "Access 'PSAN/MiCA Authorization' section",
      "Upload documents via secure upload interface",
      "Pay application fees through GECO payment module",
      "Submit application and await acknowledgment",
      "Respond to AMF queries within specified deadlines",
    ],
    acceptedFormats: ["PDF", "XHTML", "iXBRL", "ZIP"],
    oamCode: "FR_OAM",
    oamName: "Info-financiere.fr",
    oamSubmissionUrl: "https://www.info-financiere.fr/",
  },
  {
    ncaCode: "CNMV",
    ncaName: "Comision Nacional del Mercado de Valores",
    country: "Spain",
    countryCode: "ES",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Proof of Capital",
      "Insurance Documentation",
    ],
    fees: { application: 20000, annual: 12000 },
    contactEmail: "informacion@cnmv.es",
    website: "https://www.cnmv.es",
    submissionMethod: "portal",
    submissionPortalUrl: "https://sede.cnmv.gob.es/",
    submissionInstructions: [
      "Register with Cl@ve digital certificate system",
      "Access CNMV Electronic Headquarters (Sede Electronica)",
      "Navigate to 'Crypto-Asset Service Providers' section",
      "Complete online application form in Spanish",
      "Upload required documentation digitally signed",
      "Generate payment order and complete bank transfer",
      "Track application status via CNMV portal",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "ES_CNMV",
    oamName: "CNMV Official Registry",
    oamSubmissionUrl: "https://www.cnmv.es/ipps/",
  },
  {
    ncaCode: "CONSOB",
    ncaName: "Commissione Nazionale per le Societa e la Borsa",
    country: "Italy",
    countryCode: "IT",
    processingDays: 100,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Corporate Structure",
    ],
    fees: { application: 22000, annual: 14000 },
    contactEmail: "consob@consob.it",
    website: "https://www.consob.it",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.consob.it/web/area-riservata/login",
    submissionInstructions: [
      "Obtain SPID digital identity or CIE",
      "Register on CONSOB Reserved Area portal",
      "Select 'Crypto-Asset Authorization' procedure",
      "Upload all required documents with digital signature",
      "Submit application fee via PagoPA system",
      "Receive PEC confirmation with protocol number",
      "Monitor status and respond to requests via PEC",
    ],
    acceptedFormats: ["PDF", "XBRL", "iXBRL", "XML"],
    oamCode: "IT_CONSOB",
    oamName: "CONSOB Storage Mechanism",
    oamSubmissionUrl: "https://www.consob.it/web/consob/esef",
  },
  {
    ncaCode: "AFM",
    ncaName: "Authority for the Financial Markets",
    country: "Netherlands",
    countryCode: "NL",
    processingDays: 60,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 18000, annual: 10000 },
    contactEmail: "info@afm.nl",
    website: "https://www.afm.nl",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.afm.nl/en/sector/registers/meldingenportaal",
    submissionInstructions: [
      "Register for AFM Notification Portal (Meldingenportaal)",
      "Complete DigiD or eHerkenning authentication",
      "Navigate to 'Crypto-Asset Service Provider' section",
      "Complete structured application form",
      "Upload supporting documents in required format",
      "Submit application fee via iDEAL or bank transfer",
      "Track status through portal notifications",
    ],
    acceptedFormats: ["PDF", "XBRL", "XML", "ZIP"],
    oamCode: "NL_AFM",
    oamName: "AFM Regulated Information",
    oamSubmissionUrl: "https://www.afm.nl/en/professionals/registers/gereglementeerde-informatie",
  },
  {
    ncaCode: "FSMA",
    ncaName: "Financial Services and Markets Authority",
    country: "Belgium",
    countryCode: "BE",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Governance Documentation",
    ],
    fees: { application: 20000, annual: 12000 },
    contactEmail: "info@fsma.be",
    website: "https://www.fsma.be",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.fsma.be/en/registration-portal",
    submissionInstructions: [
      "Create FSMA e-services account",
      "Complete organization verification",
      "Access virtual counter for crypto-asset providers",
      "Complete application questionnaire",
      "Upload documents via secure upload",
      "Pay fees via wire transfer",
      "Monitor email for status updates",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "BE_STORI",
    oamName: "STORI (Storage of Regulated Information)",
    oamSubmissionUrl: "https://www.fsma.be/en/stori",
  },
  {
    ncaCode: "FMA",
    ncaName: "Financial Market Authority",
    country: "Austria",
    countryCode: "AT",
    processingDays: 75,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 15000, annual: 8000 },
    contactEmail: "fma@fma.gv.at",
    website: "https://www.fma.gv.at",
    submissionMethod: "portal",
    submissionPortalUrl: "https://eap.fma.gv.at/",
    submissionInstructions: [
      "Register for FMA Electronic Application Platform",
      "Complete ID Austria or Handysignatur authentication",
      "Select 'Crypto-Asset Authorization' application type",
      "Complete online application form",
      "Upload required documents",
      "Pay application fee via bank transfer",
      "Track application via EAP portal",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "AT_OeKB",
    oamName: "Oesterreichische Kontrollbank",
    oamSubmissionUrl: "https://issuerinfo.oekb.at/",
  },
  {
    ncaCode: "CBI",
    ncaName: "Central Bank of Ireland",
    country: "Ireland",
    countryCode: "IE",
    processingDays: 120,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Fitness & Probity",
    ],
    fees: { application: 35000, annual: 25000 },
    contactEmail: "enquiries@centralbank.ie",
    website: "https://www.centralbank.ie",
    submissionMethod: "portal",
    submissionPortalUrl:
      "https://www.centralbank.ie/regulation/industry-market-sectors/virtual-asset-service-providers",
    submissionInstructions: [
      "Register for Central Bank Online Reporting System (ONR)",
      "Complete Fitness & Probity pre-approval applications",
      "Access VASP/MiCA application section",
      "Complete detailed application questionnaire",
      "Upload all supporting documentation",
      "Submit application fee via EFT",
      "Engage with CBI during assessment process",
    ],
    acceptedFormats: ["PDF", "XBRL", "iXBRL", "XML"],
    oamCode: "IE_ISE",
    oamName: "Irish Stock Exchange OAM",
    oamSubmissionUrl: "https://www.ise.ie/oam/",
  },
  {
    ncaCode: "CMVM",
    ncaName: "Comissao do Mercado de Valores Mobiliarios",
    country: "Portugal",
    countryCode: "PT",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 12000, annual: 7000 },
    contactEmail: "cmvm@cmvm.pt",
    website: "https://www.cmvm.pt",
    submissionMethod: "portal",
    submissionPortalUrl: "https://web3.cmvm.pt/",
    submissionInstructions: [
      "Register on CMVM Web Portal with NIF",
      "Complete Chave Movel Digital authentication",
      "Access crypto-asset provider registration",
      "Complete application forms in Portuguese",
      "Upload certified documents",
      "Pay via Multibanco or bank transfer",
      "Monitor CMVM portal for updates",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "PT_CMVM",
    oamName: "CMVM Information System",
    oamSubmissionUrl: "https://web3.cmvm.pt/sdi/",
  },
  {
    ncaCode: "HCMC",
    ncaName: "Hellenic Capital Market Commission",
    country: "Greece",
    countryCode: "GR",
    processingDays: 100,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Capital Requirements"],
    fees: { application: 10000, annual: 6000 },
    contactEmail: "info@cmc.gov.gr",
    website: "https://www.hcmc.gr",
    submissionMethod: "email",
    submissionPortalUrl: "https://www.hcmc.gr/en_US/web/portal/vasp",
    submissionInstructions: [
      "Prepare application package per HCMC guidelines",
      "Obtain qualified electronic signature",
      "Submit documents via certified email to HCMC",
      "Transfer application fee to HCMC account",
      "Receive protocol number confirmation",
      "Respond to information requests via email",
      "Await HCMC decision notification",
    ],
    acceptedFormats: ["PDF", "ZIP"],
    oamCode: "GR_ATHEX",
    oamName: "Athens Exchange OAM",
    oamSubmissionUrl: "https://www.athexgroup.gr/oam",
  },
  {
    ncaCode: "KNF",
    ncaName: "Polish Financial Supervision Authority",
    country: "Poland",
    countryCode: "PL",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Proof of Capital",
      "IT Security Assessment",
    ],
    fees: { application: 8000, annual: 5000 },
    contactEmail: "knf@knf.gov.pl",
    website: "https://www.knf.gov.pl",
    submissionMethod: "portal",
    submissionPortalUrl: "https://esp.knf.gov.pl/",
    submissionInstructions: [
      "Register on KNF Electronic Services Platform",
      "Complete ePUAP profile verification",
      "Access VASP/MiCA application module",
      "Complete application in Polish language",
      "Upload required documents with qualified signature",
      "Pay via Polish payment system",
      "Monitor ESP for status updates",
    ],
    acceptedFormats: ["PDF", "XBRL", "XML"],
    oamCode: "PL_ESPI",
    oamName: "ESPI Information System",
    oamSubmissionUrl: "https://www.knf.gov.pl/dla_rynku/ESPI",
  },
  {
    ncaCode: "CNB",
    ncaName: "Czech National Bank",
    country: "Czech Republic",
    countryCode: "CZ",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Capital Requirements"],
    fees: { application: 10000, annual: 6000 },
    contactEmail: "podatelna@cnb.cz",
    website: "https://www.cnb.cz",
    submissionMethod: "portal",
    submissionPortalUrl: "https://apl.cnb.cz/",
    submissionInstructions: [
      "Register for CNB Application Portal",
      "Complete NIA identity verification",
      "Access crypto-asset provider section",
      "Complete structured application",
      "Upload documents in Czech",
      "Pay administrative fee",
      "Track via CNB portal",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "CZ_CNB",
    oamName: "CNB OAM",
    oamSubmissionUrl: "https://oam.cnb.cz/",
  },
  {
    ncaCode: "MNB",
    ncaName: "Magyar Nemzeti Bank",
    country: "Hungary",
    countryCode: "HU",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 7000, annual: 4000 },
    contactEmail: "info@mnb.hu",
    website: "https://www.mnb.hu",
    submissionMethod: "portal",
    submissionPortalUrl: "https://era.mnb.hu/",
    submissionInstructions: [
      "Register on MNB ERA system",
      "Complete e-Szemelyi verification",
      "Navigate to crypto-asset licensing",
      "Complete Hungarian language forms",
      "Upload required documents",
      "Pay fee via bank transfer",
      "Await MNB decision",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "HU_MNB",
    oamName: "MNB OAM",
    oamSubmissionUrl: "https://kozzetetelek.mnb.hu/",
  },
  {
    ncaCode: "FSA_DK",
    ncaName: "Danish Financial Supervisory Authority",
    country: "Denmark",
    countryCode: "DK",
    processingDays: 60,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Governance Structure",
    ],
    fees: { application: 20000, annual: 12000 },
    contactEmail: "finanstilsynet@ftnet.dk",
    website: "https://www.dfsa.dk",
    submissionMethod: "portal",
    submissionPortalUrl: "https://virk.dk/",
    submissionInstructions: [
      "Access Virk.dk business portal with NemID/MitID",
      "Navigate to DFSA authorization section",
      "Complete crypto-asset provider application",
      "Upload documentation in Danish/English",
      "Pay via Danish payment systems",
      "Monitor Virk.dk for updates",
      "Respond to DFSA queries",
    ],
    acceptedFormats: ["PDF", "XBRL", "iXBRL", "XML"],
    oamCode: "DK_CVR",
    oamName: "CVR Business Registry",
    oamSubmissionUrl: "https://datacvr.virk.dk/",
  },
  {
    ncaCode: "FIN_FSA",
    ncaName: "Financial Supervisory Authority",
    country: "Finland",
    countryCode: "FI",
    processingDays: 75,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 18000, annual: 10000 },
    contactEmail: "kirjaamo@finanssivalvonta.fi",
    website: "https://www.finanssivalvonta.fi",
    submissionMethod: "portal",
    submissionPortalUrl: "https://asiointipalvelu.finanssivalvonta.fi/",
    submissionInstructions: [
      "Register on FIN-FSA e-Services with Suomi.fi",
      "Access VASP authorization section",
      "Complete electronic application",
      "Upload supporting documents",
      "Pay fee via Finnish banking",
      "Track application status online",
      "Respond to FIN-FSA requests",
    ],
    acceptedFormats: ["PDF", "XBRL", "XML"],
    oamCode: "FI_NSM",
    oamName: "Nasdaq Nordic OAM",
    oamSubmissionUrl: "https://www.nasdaq.com/solutions/nordic-oam",
  },
  {
    ncaCode: "FI_SE",
    ncaName: "Finansinspektionen",
    country: "Sweden",
    countryCode: "SE",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "IT Security",
    ],
    fees: { application: 22000, annual: 14000 },
    contactEmail: "finansinspektionen@fi.se",
    website: "https://www.fi.se",
    submissionMethod: "portal",
    submissionPortalUrl: "https://fi.se/en/our-registers/apply-for-authorisation/",
    submissionInstructions: [
      "Register on FI e-Services with BankID",
      "Access crypto-asset provider section",
      "Complete structured application forms",
      "Upload required documentation",
      "Pay application fee online",
      "Monitor e-Services for status",
      "Engage with FI during review",
    ],
    acceptedFormats: ["PDF", "XBRL", "iXBRL", "XML"],
    oamCode: "SE_NSM",
    oamName: "Nasdaq Stockholm OAM",
    oamSubmissionUrl: "https://www.nasdaq.com/solutions/nordic-oam",
  },
  {
    ncaCode: "CSSF",
    ncaName: "Commission de Surveillance du Secteur Financier",
    country: "Luxembourg",
    countryCode: "LU",
    processingDays: 60,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Proof of Capital",
      "Governance",
    ],
    fees: { application: 30000, annual: 18000 },
    contactEmail: "direction@cssf.lu",
    website: "https://www.cssf.lu",
    submissionMethod: "portal",
    submissionPortalUrl: "https://edesk.cssf.lu/",
    submissionInstructions: [
      "Register for CSSF eDesk portal with LuxTrust",
      "Complete organizational profile",
      "Access MiCA/CASP authorization module",
      "Complete comprehensive application",
      "Upload documents via secure upload",
      "Pay fees through Luxembourg banking",
      "Track via eDesk notifications",
    ],
    acceptedFormats: ["PDF", "XBRL", "iXBRL", "ZIP"],
    oamCode: "LU_OAM",
    oamName: "Luxembourg OAM",
    oamSubmissionUrl: "https://www.oam.lu/",
  },
  {
    ncaCode: "MFSA",
    ncaName: "Malta Financial Services Authority",
    country: "Malta",
    countryCode: "MT",
    processingDays: 90,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "Technology Audit",
    ],
    fees: { application: 25000, annual: 15000 },
    contactEmail: "communications@mfsa.mt",
    website: "https://www.mfsa.mt",
    submissionMethod: "portal",
    submissionPortalUrl: "https://licensingportal.mfsa.mt/",
    submissionInstructions: [
      "Register on MFSA Licensing Portal",
      "Complete entity verification with Malta e-ID",
      "Navigate to 'VFA/MiCA Authorization'",
      "Complete detailed questionnaires",
      "Upload all required documentation",
      "Pay application fee via bank transfer",
      "Respond to MFSA clarification requests",
      "Attend scheduled MFSA meetings if required",
    ],
    acceptedFormats: ["PDF", "XBRL", "XML", "ZIP"],
    oamCode: "MT_MSE",
    oamName: "Malta Stock Exchange OAM",
    oamSubmissionUrl: "https://www.borzamalta.com.mt/oam",
  },
  {
    ncaCode: "CYSEC",
    ncaName: "Cyprus Securities and Exchange Commission",
    country: "Cyprus",
    countryCode: "CY",
    processingDays: 75,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Proof of Capital",
      "Due Diligence",
    ],
    fees: { application: 20000, annual: 12000 },
    contactEmail: "info@cysec.gov.cy",
    website: "https://www.cysec.gov.cy",
    submissionMethod: "portal",
    submissionPortalUrl: "https://portal.cysec.gov.cy/",
    submissionInstructions: [
      "Register for CySEC Electronic Platform",
      "Complete Cyprus e-Government authentication",
      "Access CASP authorization section",
      "Complete application forms in Greek/English",
      "Upload certified documents",
      "Submit fee via Cyprus banking system",
      "Attend CySEC interview if requested",
      "Monitor portal for decision",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "CY_CSE",
    oamName: "Cyprus Stock Exchange OAM",
    oamSubmissionUrl: "https://www.cse.com.cy/en-GB/oam/",
  },
  {
    ncaCode: "FKTK",
    ncaName: "Financial and Capital Market Commission",
    country: "Latvia",
    countryCode: "LV",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Capital Requirements"],
    fees: { application: 8000, annual: 5000 },
    contactEmail: "fktk@fktk.lv",
    website: "https://www.fktk.lv",
    submissionMethod: "portal",
    submissionPortalUrl: "https://latvija.lv/",
    submissionInstructions: [
      "Access Latvija.lv with eID or Smart-ID",
      "Navigate to FKTK services",
      "Complete VASP/MiCA application",
      "Upload documents in Latvian",
      "Pay via Latvian banking",
      "Track application online",
      "Respond to FKTK requests",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "LV_NSM",
    oamName: "Nasdaq Riga OAM",
    oamSubmissionUrl: "https://www.nasdaqbaltic.com/",
  },
  {
    ncaCode: "LB",
    ncaName: "Bank of Lithuania",
    country: "Lithuania",
    countryCode: "LT",
    processingDays: 60,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 10000, annual: 6000 },
    contactEmail: "info@lb.lt",
    website: "https://www.lb.lt",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.lb.lt/en/licensed-crypto-asset-service-providers",
    submissionInstructions: [
      "Register on Bank of Lithuania portal",
      "Complete Smart-ID or eID verification",
      "Access VASP licensing section",
      "Complete application in English/Lithuanian",
      "Upload required documents",
      "Pay via Lithuanian banking",
      "Track status and respond to queries",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "LT_NSM",
    oamName: "Nasdaq Vilnius OAM",
    oamSubmissionUrl: "https://www.nasdaqbaltic.com/",
  },
  {
    ncaCode: "EFSA",
    ncaName: "Estonian Financial Supervision Authority",
    country: "Estonia",
    countryCode: "EE",
    processingDays: 60,
    requiredDocuments: [
      "Business Plan",
      "AML Policy",
      "Whitepaper",
      "Capital Requirements",
      "IT Infrastructure",
    ],
    fees: { application: 12000, annual: 7000 },
    contactEmail: "info@fi.ee",
    website: "https://www.fi.ee",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.fi.ee/en/investment/virtual-asset-service-providers",
    submissionInstructions: [
      "Access via eesti.ee with ID-card or Mobile-ID",
      "Complete VASP authorization application",
      "Upload all required documentation",
      "Pay application fee online",
      "Respond to EFSA information requests",
      "Await decision notification",
    ],
    acceptedFormats: ["PDF", "XBRL", "XML"],
    oamCode: "EE_NSM",
    oamName: "Nasdaq Tallinn OAM",
    oamSubmissionUrl: "https://www.nasdaqbaltic.com/",
  },
  {
    ncaCode: "ASF",
    ncaName: "Financial Supervisory Authority",
    country: "Romania",
    countryCode: "RO",
    processingDays: 100,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 6000, annual: 3500 },
    contactEmail: "office@asfromania.ro",
    website: "https://www.asfromania.ro",
    submissionMethod: "email",
    submissionPortalUrl: "https://asfromania.ro/en/",
    submissionInstructions: [
      "Prepare complete application package",
      "Obtain qualified electronic signature",
      "Submit via ASF official email",
      "Pay fee to ASF bank account",
      "Receive protocol registration",
      "Respond to ASF queries via email",
      "Await ASF decision",
    ],
    acceptedFormats: ["PDF", "ZIP"],
    oamCode: "RO_BVB",
    oamName: "Bucharest Stock Exchange OAM",
    oamSubmissionUrl: "https://www.bvb.ro/OAM",
  },
  {
    ncaCode: "FSC_BG",
    ncaName: "Financial Supervision Commission",
    country: "Bulgaria",
    countryCode: "BG",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Capital Requirements"],
    fees: { application: 5000, annual: 3000 },
    contactEmail: "bg_fsc@fsc.bg",
    website: "https://www.fsc.bg",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.fsc.bg/en/e-services/",
    submissionInstructions: [
      "Register on FSC electronic services",
      "Complete eID verification",
      "Access VASP licensing section",
      "Complete Bulgarian language forms",
      "Upload certified documents",
      "Pay via Bulgarian banking",
      "Monitor for FSC decision",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "BG_BSE",
    oamName: "Bulgarian Stock Exchange OAM",
    oamSubmissionUrl: "https://www.bse-sofia.bg/?page=OfficiallyAppointedMechanism",
  },
  {
    ncaCode: "HANFA",
    ncaName: "Croatian Financial Services Supervisory Agency",
    country: "Croatia",
    countryCode: "HR",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 7000, annual: 4000 },
    contactEmail: "info@hanfa.hr",
    website: "https://www.hanfa.hr",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.hanfa.hr/e-services/",
    submissionInstructions: [
      "Register on HANFA e-Services portal",
      "Complete Croatian eID verification",
      "Access crypto-asset provider section",
      "Complete Croatian language application",
      "Upload required documentation",
      "Pay application fee",
      "Await HANFA decision",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "HR_ZSE",
    oamName: "Zagreb Stock Exchange OAM",
    oamSubmissionUrl: "https://www.zse.hr/oam/",
  },
  {
    ncaCode: "NBS",
    ncaName: "National Bank of Slovakia",
    country: "Slovakia",
    countryCode: "SK",
    processingDays: 90,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Capital Requirements"],
    fees: { application: 8000, annual: 5000 },
    contactEmail: "info@nbs.sk",
    website: "https://www.nbs.sk",
    submissionMethod: "portal",
    submissionPortalUrl: "https://subjekty.nbs.sk/",
    submissionInstructions: [
      "Register on NBS Subjects portal",
      "Complete Slovak eID verification",
      "Access VASP authorization section",
      "Complete Slovak language forms",
      "Upload certified documents",
      "Pay via Slovak banking",
      "Track application status",
    ],
    acceptedFormats: ["PDF", "XBRL", "ZIP"],
    oamCode: "SK_BSSE",
    oamName: "Bratislava Stock Exchange OAM",
    oamSubmissionUrl: "https://www.bsse.sk/oam/",
  },
  {
    ncaCode: "ATVP",
    ncaName: "Securities Market Agency",
    country: "Slovenia",
    countryCode: "SI",
    processingDays: 75,
    requiredDocuments: ["Business Plan", "AML Policy", "Whitepaper", "Proof of Capital"],
    fees: { application: 6000, annual: 3500 },
    contactEmail: "atvp@atvp.si",
    website: "https://www.atvp.si",
    submissionMethod: "portal",
    submissionPortalUrl: "https://www.atvp.si/en/regulated-entities/virtual-assets",
    submissionInstructions: [
      "Access ATVP portal with SIGEN-CA certificate",
      "Complete VASP authorization form",
      "Upload required Slovenian documents",
      "Pay application fee online",
      "Track application status",
      "Respond to ATVP queries",
      "Await decision notification",
    ],
    acceptedFormats: ["PDF", "XML", "ZIP"],
    oamCode: "SI_LJSE",
    oamName: "Ljubljana Stock Exchange OAM",
    oamSubmissionUrl: "https://www.ljse.si/en/oam",
  },
];

class NcaPassportService {
  async getNcaRequirements(): Promise<NcaRequirement[]> {
    return await storage.getAllNcaRequirements();
  }

  async getNcaByCode(ncaCode: string): Promise<NcaRequirement | undefined> {
    return await storage.getNcaRequirementByCode(ncaCode);
  }

  async validateApplication(
    application: Partial<InsertNcaPassportApplication>,
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!application.organizationId) {
      errors.push("Organization ID is required");
    }

    if (!application.homeNca) {
      errors.push("Home NCA is required");
    } else {
      const homeNca = await this.getNcaByCode(application.homeNca);
      if (!homeNca) {
        errors.push(`Invalid home NCA code: ${application.homeNca}`);
      }
    }

    if (!application.hostNcas || application.hostNcas.length === 0) {
      errors.push("At least one host NCA is required for passporting");
    } else {
      for (const hostNca of application.hostNcas) {
        const nca = await this.getNcaByCode(hostNca);
        if (!nca) {
          errors.push(`Invalid host NCA code: ${hostNca}`);
        }
      }

      if (application.hostNcas.includes(application.homeNca || "")) {
        warnings.push("Home NCA is included in host NCAs list");
      }
    }

    if (!application.serviceTypes || application.serviceTypes.length === 0) {
      errors.push("At least one service type is required");
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  async estimateProcessingTime(hostNcas: string[]): Promise<ProcessingEstimate> {
    const breakdown: Array<{
      ncaCode: string;
      country: string;
      processingDays: number;
    }> = [];

    let maxProcessingDays = 0;

    for (const ncaCode of hostNcas) {
      const nca = await this.getNcaByCode(ncaCode);
      if (nca) {
        const days = nca.processingDays || 90;
        breakdown.push({
          ncaCode: nca.ncaCode,
          country: nca.country,
          processingDays: days,
        });
        maxProcessingDays = Math.max(maxProcessingDays, days);
      }
    }

    return {
      estimatedDays: maxProcessingDays,
      breakdown,
      totalHostNcas: hostNcas.length,
    };
  }

  async generateNotification(
    applicationId: string,
    fromNca: string,
    toNca: string,
    notificationType: "submission" | "acknowledgment" | "query" | "approval" | "rejection",
    content: Record<string, unknown> = {},
  ): Promise<NcaPassportNotification> {
    const notification: InsertNcaPassportNotification = {
      applicationId,
      fromNca,
      toNca,
      notificationType,
      content,
      sentAt: new Date(),
    };

    return await storage.createNcaPassportNotification(notification);
  }

  async submitApplication(applicationId: string): Promise<NcaPassportApplication> {
    const application = await storage.getNcaPassportApplication(applicationId);
    if (!application) {
      throw new Error("Application not found");
    }

    if (application.status !== "draft") {
      throw new Error("Only draft applications can be submitted");
    }

    const updated = await storage.updateNcaPassportApplication(applicationId, {
      status: "submitted",
      submissionDate: new Date(),
    });

    if (!updated) {
      throw new Error("Failed to update application");
    }

    await this.generateNotification(
      applicationId,
      application.homeNca,
      application.homeNca,
      "submission",
      {
        message: "Passport application submitted for review",
        hostNcas: application.hostNcas,
        serviceTypes: application.serviceTypes,
      },
    );

    return updated;
  }

  async getDashboard(organizationId: string): Promise<PassportDashboard> {
    const applications = await storage.getNcaPassportApplications(organizationId);
    const allNcas = await this.getNcaRequirements();

    const byStatus: Record<string, number> = {
      draft: 0,
      submitted: 0,
      under_review: 0,
      approved: 0,
      rejected: 0,
    };

    let activePassports = 0;
    let pendingNotifications = 0;
    const upcomingExpirations: PassportDashboard["upcomingExpirations"] = [];
    const coveredCountryCodes = new Set<string>();

    for (const app of applications) {
      byStatus[app.status || "draft"]++;

      if (app.status === "approved") {
        activePassports++;
        for (const hostNca of app.hostNcas || []) {
          const nca = allNcas.find((n) => n.ncaCode === hostNca);
          if (nca) {
            coveredCountryCodes.add(nca.countryCode);
          }
        }

        if (app.expiryDate) {
          const daysRemaining = Math.ceil(
            (new Date(app.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          );
          if (daysRemaining <= 90 && daysRemaining > 0) {
            upcomingExpirations.push({
              applicationId: app.id,
              passportNumber: app.passportNumber,
              expiryDate: app.expiryDate,
              daysRemaining,
            });
          }
        }
      }

      if (app.status === "submitted" || app.status === "under_review") {
        const notifications = await storage.getNcaPassportNotifications(app.id);
        pendingNotifications += notifications.filter((n) => !n.respondedAt).length;
      }
    }

    const coverageByCountry = allNcas.map((nca) => ({
      country: nca.country,
      countryCode: nca.countryCode,
      status: coveredCountryCodes.has(nca.countryCode) ? "covered" : "not_covered",
    }));

    return {
      totalApplications: applications.length,
      byStatus,
      activePassports,
      pendingNotifications,
      upcomingExpirations: upcomingExpirations.sort((a, b) => a.daysRemaining - b.daysRemaining),
      coverageByCountry,
    };
  }

  async seedNcaRequirements(): Promise<void> {
    for (const nca of EU_NCA_SEED_DATA) {
      await storage.upsertNcaRequirement(nca);
    }
  }

  async seedSampleApplications(organizationId: string): Promise<void> {
    const existingApps = await storage.getNcaPassportApplications(organizationId);
    if (existingApps.length > 0) {
      return;
    }

    const sampleApps: InsertNcaPassportApplication[] = [
      {
        organizationId,
        homeNca: "BAFIN",
        hostNcas: ["AMF", "AFM", "CSSF", "MFSA"],
        serviceTypes: ["Exchange Services", "Custody Services", "Advisory Services"],
        status: "approved",
        submissionDate: new Date("2024-06-15"),
        approvalDate: new Date("2024-09-15"),
        expiryDate: new Date("2026-09-15"),
        passportNumber: "MiCA-DE-2024-001",
      },
      {
        organizationId,
        homeNca: "BAFIN",
        hostNcas: ["CONSOB", "CNMV", "CMVM"],
        serviceTypes: ["Exchange Services", "Custody Services"],
        status: "under_review",
        submissionDate: new Date("2024-11-01"),
      },
      {
        organizationId,
        homeNca: "BAFIN",
        hostNcas: ["KNF", "CNB", "MNB"],
        serviceTypes: ["Advisory Services"],
        status: "draft",
      },
    ];

    for (const app of sampleApps) {
      await storage.createNcaPassportApplication(app);
    }
  }
}

export const ncaPassportService = new NcaPassportService();
