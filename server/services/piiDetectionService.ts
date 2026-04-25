/**
 * PII Detection Service
 *
 * Detects personally identifiable information in text data.
 * Used by the Free Data Risk Scanner for lead generation.
 */

export interface PIIFindings {
  emails: number;
  ssn: number;
  creditCards: number;
  phoneNumbers: number;
  addresses: number;
  names: number;
  dob: number;
  ipAddresses: number;
  other: number;
  total: number;
  toxicDataFound: boolean;
  riskScore: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  details: PIIDetail[];
}

export interface PIIDetail {
  type: string;
  count: number;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
}

// PII Detection Patterns
const PII_PATTERNS = {
  // Email addresses
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,

  // US Social Security Numbers (XXX-XX-XXXX or XXXXXXXXX)
  ssn: /\b(?!000|666|9\d{2})\d{3}[-\s]?(?!00)\d{2}[-\s]?(?!0000)\d{4}\b/g,

  // Credit Card Numbers (Visa, MC, Amex, Discover)
  creditCard:
    /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,

  // US Phone Numbers
  phoneUS: /\b(?:\+?1[-.\s]?)?\(?[2-9][0-9]{2}\)?[-.\s]?[2-9][0-9]{2}[-.\s]?[0-9]{4}\b/g,

  // International Phone Numbers
  phoneIntl: /\b\+[1-9]\d{1,14}\b/g,

  // IP Addresses (IPv4)
  ipv4: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,

  // Dates of Birth (various formats)
  dob: /\b(?:0?[1-9]|1[0-2])[-\/](?:0?[1-9]|[12][0-9]|3[01])[-\/](?:19|20)\d{2}\b/g,

  // US Street Addresses
  address:
    /\b\d{1,5}\s+(?:[A-Za-z]+\s+){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Way|Circle|Cir|Place|Pl)\.?\b/gi,

  // US ZIP Codes
  zipCode: /\b\d{5}(?:-\d{4})?\b/g,

  // Driver's License patterns (state-specific, simplified)
  driversLicense: /\b[A-Z]{1,2}\d{6,8}\b/g,

  // Passport Numbers (simplified)
  passport: /\b[A-Z]{1,2}\d{6,9}\b/g,

  // Bank Account Numbers (simplified - 8-17 digits)
  bankAccount: /\b\d{8,17}\b/g,

  // Medical Record Numbers
  mrn: /\b(?:MRN|Patient\s*ID|Medical\s*Record)[\s:#]*\d{6,12}\b/gi,
};

// Common name patterns (first names)
const COMMON_FIRST_NAMES = [
  "james",
  "john",
  "robert",
  "michael",
  "william",
  "david",
  "richard",
  "joseph",
  "thomas",
  "charles",
  "mary",
  "patricia",
  "jennifer",
  "linda",
  "elizabeth",
  "barbara",
  "susan",
  "jessica",
  "sarah",
  "karen",
  "christopher",
  "daniel",
  "matthew",
  "anthony",
  "mark",
  "donald",
  "steven",
  "paul",
  "andrew",
  "joshua",
  "nancy",
  "betty",
  "margaret",
  "sandra",
  "ashley",
  "dorothy",
  "kimberly",
  "emily",
  "donna",
  "michelle",
];

/**
 * Detect PII in text content
 */
export function detectPII(content: string): PIIFindings {
  const findings: PIIFindings = {
    emails: 0,
    ssn: 0,
    creditCards: 0,
    phoneNumbers: 0,
    addresses: 0,
    names: 0,
    dob: 0,
    ipAddresses: 0,
    other: 0,
    total: 0,
    toxicDataFound: false,
    riskScore: 0,
    riskLevel: "low",
    details: [],
  };

  // Detect each PII type
  const emailMatches = content.match(PII_PATTERNS.email) || [];
  findings.emails = new Set(emailMatches.map((e) => e.toLowerCase())).size;

  const ssnMatches = content.match(PII_PATTERNS.ssn) || [];
  findings.ssn = ssnMatches.length;

  const ccMatches = content.match(PII_PATTERNS.creditCard) || [];
  findings.creditCards = ccMatches.length;

  const phoneUSMatches = content.match(PII_PATTERNS.phoneUS) || [];
  const phoneIntlMatches = content.match(PII_PATTERNS.phoneIntl) || [];
  findings.phoneNumbers = phoneUSMatches.length + phoneIntlMatches.length;

  const addressMatches = content.match(PII_PATTERNS.address) || [];
  findings.addresses = addressMatches.length;

  const dobMatches = content.match(PII_PATTERNS.dob) || [];
  findings.dob = dobMatches.length;

  const ipMatches = content.match(PII_PATTERNS.ipv4) || [];
  findings.ipAddresses = ipMatches.length;

  // Count potential names (words that match common first names)
  const words = content.toLowerCase().split(/\s+/);
  const nameMatches = words.filter((w) => COMMON_FIRST_NAMES.includes(w));
  findings.names = Math.min(nameMatches.length, 100); // Cap at 100

  // Other PII (ZIP codes, etc.)
  const zipMatches = content.match(PII_PATTERNS.zipCode) || [];
  const mrnMatches = content.match(PII_PATTERNS.mrn) || [];
  findings.other = zipMatches.length + mrnMatches.length;

  // Calculate totals
  findings.total =
    findings.emails +
    findings.ssn +
    findings.creditCards +
    findings.phoneNumbers +
    findings.addresses +
    findings.names +
    findings.dob +
    findings.ipAddresses +
    findings.other;

  // Determine if toxic data found (unprotected SSN or credit cards)
  findings.toxicDataFound = findings.ssn > 0 || findings.creditCards > 0;

  // Calculate risk score (0-100)
  let riskScore = 0;
  riskScore += findings.ssn * 25; // SSN is highly sensitive
  riskScore += findings.creditCards * 25; // Credit cards are highly sensitive
  riskScore += findings.emails * 2;
  riskScore += findings.phoneNumbers * 3;
  riskScore += findings.addresses * 5;
  riskScore += findings.dob * 10;
  riskScore += findings.names * 1;
  riskScore += findings.ipAddresses * 2;
  riskScore += findings.other * 1;

  findings.riskScore = Math.min(100, riskScore);

  // Determine risk level
  if (findings.riskScore >= 75 || findings.ssn > 0 || findings.creditCards > 0) {
    findings.riskLevel = "critical";
  } else if (findings.riskScore >= 50) {
    findings.riskLevel = "high";
  } else if (findings.riskScore >= 25) {
    findings.riskLevel = "medium";
  } else {
    findings.riskLevel = "low";
  }

  // Build details
  if (findings.emails > 0) {
    findings.details.push({
      type: "Email Addresses",
      count: findings.emails,
      severity: "medium",
      description: "Email addresses can be used for phishing and identity correlation.",
    });
  }
  if (findings.ssn > 0) {
    findings.details.push({
      type: "Social Security Numbers",
      count: findings.ssn,
      severity: "critical",
      description: "SSNs are highly sensitive. Exposure can lead to identity theft.",
    });
  }
  if (findings.creditCards > 0) {
    findings.details.push({
      type: "Credit Card Numbers",
      count: findings.creditCards,
      severity: "critical",
      description: "Payment card data requires PCI-DSS compliance. Immediate action needed.",
    });
  }
  if (findings.phoneNumbers > 0) {
    findings.details.push({
      type: "Phone Numbers",
      count: findings.phoneNumbers,
      severity: "medium",
      description: "Phone numbers can be used for social engineering attacks.",
    });
  }
  if (findings.addresses > 0) {
    findings.details.push({
      type: "Physical Addresses",
      count: findings.addresses,
      severity: "medium",
      description: "Physical addresses are personal data under GDPR and CCPA.",
    });
  }
  if (findings.dob > 0) {
    findings.details.push({
      type: "Dates of Birth",
      count: findings.dob,
      severity: "high",
      description: "DOB combined with name can enable identity theft.",
    });
  }
  if (findings.ipAddresses > 0) {
    findings.details.push({
      type: "IP Addresses",
      count: findings.ipAddresses,
      severity: "low",
      description: "IP addresses are considered personal data under GDPR.",
    });
  }
  if (findings.names > 0) {
    findings.details.push({
      type: "Personal Names",
      count: findings.names,
      severity: "low",
      description: "Names alone are low risk but combined with other data increase exposure.",
    });
  }

  return findings;
}

/**
 * Parse CSV content into rows for record counting
 */
export function parseCSV(content: string): string[][] {
  const lines = content.split(/\r?\n/).filter((line) => line.trim());
  return lines.map((line) => {
    // Simple CSV parsing (handles basic cases)
    const matches = line.match(/("([^"]*(?:""[^"]*)*)"|[^,]+|(?<=,)(?=,)|(?<=,)$)/g);
    return matches ? matches.map((cell) => cell.replace(/^"|"$/g, "").replace(/""/g, '"')) : [line];
  });
}

/**
 * Extract company domain from email
 */
export function extractDomain(email: string): string | null {
  const match = email.match(/@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (!match) return null;

  const domain = match[1].toLowerCase();

  // Skip common free email providers
  const freeProviders = [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "aol.com",
    "icloud.com",
    "mail.com",
    "protonmail.com",
  ];
  if (freeProviders.includes(domain)) return null;

  return domain;
}
