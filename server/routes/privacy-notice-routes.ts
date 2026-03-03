import { Router, Request, Response } from "express";
import { z } from "zod";

const router = Router();

// Type definitions
interface PrivacyNotice {
  id: string;
  name: string;
  type: "privacy_policy" | "cookie_notice" | "terms_of_service" | "data_processing" | "consent_notice";
  status: "published" | "draft" | "outdated" | "review_needed";
  version: string;
  language: string;
  content?: string;
  lastUpdated: string;
  nextReviewDate: string;
  publishedLocations: string[];
  viewCount: number;
  regulations: string[];
  orgId?: string;
}

interface PropertyScan {
  id: string;
  url: string;
  type: "website" | "mobile_app" | "intranet";
  lastScanned: string;
  status: "healthy" | "warning" | "critical";
  issues: {
    type: string;
    message: string;
    severity: "low" | "medium" | "high";
  }[];
  noticesFound: number;
  outdatedNotices: number;
  orgId?: string;
}

interface KnownUser {
  id: string;
  identifier: string;
  consentPreferences: Record<string, boolean>;
  lastUpdated: string;
  devices: number;
  region: string;
  orgId?: string;
}

interface GPCSignal {
  id: string;
  detected: boolean;
  honored: boolean;
  signalSource: string;
  userAgent?: string;
  ipHash?: string;
  timestamp: string;
  orgId?: string;
}

// Validation schemas
const createNoticeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["privacy_policy", "cookie_notice", "terms_of_service", "data_processing", "consent_notice"]),
  language: z.string().min(2).max(10).default("en"),
  content: z.string().optional(),
  regulations: z.array(z.string()).optional(),
});

const updateNoticeSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(["privacy_policy", "cookie_notice", "terms_of_service", "data_processing", "consent_notice"]).optional(),
  status: z.enum(["published", "draft", "outdated", "review_needed"]).optional(),
  language: z.string().min(2).max(10).optional(),
  content: z.string().optional(),
  regulations: z.array(z.string()).optional(),
  publishedLocations: z.array(z.string()).optional(),
});

const createPropertySchema = z.object({
  url: z.string().url("Valid URL required"),
  type: z.enum(["website", "mobile_app", "intranet"]).optional(),
});

const recordKnownUserSchema = z.object({
  identifier: z.string().min(1, "Identifier is required"),
  consentPreferences: z.record(z.boolean()),
  region: z.string().optional(),
});

const recordGPCSchema = z.object({
  detected: z.boolean(),
  honored: z.boolean().optional(),
  source: z.string().optional(),
  userAgent: z.string().optional(),
});

// In-memory storage (in production, this would be database-backed)
const privacyNotices: PrivacyNotice[] = [
  {
    id: "pn-001",
    name: "Global Privacy Policy",
    type: "privacy_policy",
    status: "published",
    version: "2.4",
    language: "en",
    lastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com/privacy", "https://app.example.com/privacy"],
    viewCount: 15420,
    regulations: ["GDPR", "CCPA", "LGPD"],
  },
  {
    id: "pn-002",
    name: "Cookie Notice",
    type: "cookie_notice",
    status: "published",
    version: "1.8",
    language: "en",
    lastUpdated: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com"],
    viewCount: 45000,
    regulations: ["GDPR", "ePrivacy"],
  },
  {
    id: "pn-003",
    name: "GDPR Privacy Notice (German)",
    type: "privacy_policy",
    status: "published",
    version: "2.1",
    language: "de",
    lastUpdated: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.de/datenschutz"],
    viewCount: 3200,
    regulations: ["GDPR"],
  },
  {
    id: "pn-004",
    name: "California Privacy Notice",
    type: "privacy_policy",
    status: "review_needed",
    version: "1.5",
    language: "en",
    lastUpdated: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com/ca-privacy"],
    viewCount: 8900,
    regulations: ["CCPA", "CPRA"],
  },
  {
    id: "pn-005",
    name: "LGPD Privacy Notice (Portuguese)",
    type: "privacy_policy",
    status: "outdated",
    version: "1.2",
    language: "pt-BR",
    lastUpdated: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com.br/privacidade"],
    viewCount: 2100,
    regulations: ["LGPD"],
  },
  {
    id: "pn-006",
    name: "Terms of Service",
    type: "terms_of_service",
    status: "published",
    version: "3.0",
    language: "en",
    lastUpdated: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com/terms"],
    viewCount: 22000,
    regulations: [],
  },
  {
    id: "pn-007",
    name: "Data Processing Agreement",
    type: "data_processing",
    status: "published",
    version: "2.0",
    language: "en",
    lastUpdated: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: [],
    viewCount: 560,
    regulations: ["GDPR"],
  },
  {
    id: "pn-008",
    name: "Blockchain Data Notice",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    lastUpdated: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com/blockchain-privacy"],
    viewCount: 890,
    regulations: ["GDPR", "MiCA"],
  },
  {
    id: "pn-009",
    name: "AI/ML Processing Notice",
    type: "consent_notice",
    status: "published",
    version: "1.1",
    language: "en",
    lastUpdated: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: ["https://example.com/ai-privacy"],
    viewCount: 1200,
    regulations: ["EU AI Act", "GDPR"],
  },
  {
    id: "pn-010",
    name: "DPDPA Privacy Notice (Hindi)",
    type: "privacy_policy",
    status: "draft",
    version: "0.9",
    language: "hi",
    lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    publishedLocations: [],
    viewCount: 0,
    regulations: ["DPDPA"],
  },
];

const properties: PropertyScan[] = [
  {
    id: "prop-001",
    url: "https://example.com",
    type: "website",
    lastScanned: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "healthy",
    issues: [],
    noticesFound: 4,
    outdatedNotices: 0,
  },
  {
    id: "prop-002",
    url: "https://app.example.com",
    type: "website",
    lastScanned: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "warning",
    issues: [
      { type: "outdated", message: "Privacy policy last updated 6 months ago", severity: "medium" },
    ],
    noticesFound: 2,
    outdatedNotices: 1,
  },
  {
    id: "prop-003",
    url: "https://example.de",
    type: "website",
    lastScanned: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "healthy",
    issues: [],
    noticesFound: 2,
    outdatedNotices: 0,
  },
  {
    id: "prop-004",
    url: "com.example.mobileapp",
    type: "mobile_app",
    lastScanned: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "critical",
    issues: [
      { type: "missing", message: "No cookie notice found", severity: "high" },
      { type: "outdated", message: "Privacy policy version mismatch", severity: "medium" },
    ],
    noticesFound: 1,
    outdatedNotices: 1,
  },
];

const knownUsers: KnownUser[] = [
  {
    id: "ku-001",
    identifier: "usr_a1b2c3d4e5f6",
    consentPreferences: { analytics: true, advertising: false, functional: true },
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    devices: 3,
    region: "US-CA",
  },
  {
    id: "ku-002",
    identifier: "usr_g7h8i9j0k1l2",
    consentPreferences: { analytics: false, advertising: false, functional: true },
    lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    devices: 2,
    region: "EU-DE",
  },
  {
    id: "ku-003",
    identifier: "usr_m3n4o5p6q7r8",
    consentPreferences: { analytics: true, advertising: true, functional: true },
    lastUpdated: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    devices: 1,
    region: "BR",
  },
  {
    id: "ku-004",
    identifier: "usr_s9t0u1v2w3x4",
    consentPreferences: { analytics: false, advertising: false, functional: false },
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    devices: 4,
    region: "IN",
  },
  {
    id: "ku-005",
    identifier: "usr_y5z6a7b8c9d0",
    consentPreferences: { analytics: true, advertising: false, functional: true },
    lastUpdated: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    devices: 2,
    region: "JP",
  },
];

const gpcSignals: GPCSignal[] = [];
let gpcStats = {
  total: 1250,
  detected: 342,
  honored: 340,
};

// Supported languages (51 total - matching OneTrust's 60+ and TrustArc's multi-language)
const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", region: "Global" },
  { code: "es", name: "Spanish", region: "Global" },
  { code: "fr", name: "French", region: "Global" },
  { code: "de", name: "German", region: "Europe" },
  { code: "it", name: "Italian", region: "Europe" },
  { code: "pt", name: "Portuguese", region: "Global" },
  { code: "pt-BR", name: "Portuguese (Brazil)", region: "Americas" },
  { code: "nl", name: "Dutch", region: "Europe" },
  { code: "pl", name: "Polish", region: "Europe" },
  { code: "cs", name: "Czech", region: "Europe" },
  { code: "sk", name: "Slovak", region: "Europe" },
  { code: "hu", name: "Hungarian", region: "Europe" },
  { code: "ro", name: "Romanian", region: "Europe" },
  { code: "bg", name: "Bulgarian", region: "Europe" },
  { code: "el", name: "Greek", region: "Europe" },
  { code: "sv", name: "Swedish", region: "Europe" },
  { code: "da", name: "Danish", region: "Europe" },
  { code: "fi", name: "Finnish", region: "Europe" },
  { code: "no", name: "Norwegian", region: "Europe" },
  { code: "ru", name: "Russian", region: "Europe/Asia" },
  { code: "uk", name: "Ukrainian", region: "Europe" },
  { code: "zh-CN", name: "Chinese (Simplified)", region: "Asia" },
  { code: "zh-TW", name: "Chinese (Traditional)", region: "Asia" },
  { code: "ja", name: "Japanese", region: "Asia" },
  { code: "ko", name: "Korean", region: "Asia" },
  { code: "th", name: "Thai", region: "Asia" },
  { code: "vi", name: "Vietnamese", region: "Asia" },
  { code: "id", name: "Indonesian", region: "Asia" },
  { code: "ms", name: "Malay", region: "Asia" },
  { code: "hi", name: "Hindi", region: "Asia" },
  { code: "bn", name: "Bengali", region: "Asia" },
  { code: "ta", name: "Tamil", region: "Asia" },
  { code: "te", name: "Telugu", region: "Asia" },
  { code: "mr", name: "Marathi", region: "Asia" },
  { code: "ar", name: "Arabic", region: "Middle East" },
  { code: "he", name: "Hebrew", region: "Middle East" },
  { code: "tr", name: "Turkish", region: "Middle East" },
  { code: "fa", name: "Persian", region: "Middle East" },
  { code: "sw", name: "Swahili", region: "Africa" },
  { code: "af", name: "Afrikaans", region: "Africa" },
  { code: "zu", name: "Zulu", region: "Africa" },
  { code: "xh", name: "Xhosa", region: "Africa" },
  { code: "am", name: "Amharic", region: "Africa" },
  { code: "ha", name: "Hausa", region: "Africa" },
  { code: "yo", name: "Yoruba", region: "Africa" },
  { code: "ig", name: "Igbo", region: "Africa" },
  { code: "tl", name: "Filipino", region: "Asia" },
  { code: "ur", name: "Urdu", region: "Asia" },
  { code: "ca", name: "Catalan", region: "Europe" },
  { code: "eu", name: "Basque", region: "Europe" },
  { code: "gl", name: "Galician", region: "Europe" },
];

// Helper to increment version
function incrementVersion(version: string): string {
  const parts = version.split(".");
  if (parts.length === 2) {
    const minor = parseInt(parts[1], 10) + 1;
    return `${parts[0]}.${minor}`;
  }
  return "1.1";
}

// ==================== PRIVACY NOTICES ROUTES ====================

// GET all privacy notices
router.get("/", (req: Request, res: Response) => {
  const { status, language, type, search } = req.query;
  
  let filtered = [...privacyNotices];
  
  if (status && typeof status === "string") {
    filtered = filtered.filter(n => n.status === status);
  }
  if (language && typeof language === "string") {
    filtered = filtered.filter(n => n.language === language);
  }
  if (type && typeof type === "string") {
    filtered = filtered.filter(n => n.type === type);
  }
  if (search && typeof search === "string") {
    const query = search.toLowerCase();
    filtered = filtered.filter(n => 
      n.name.toLowerCase().includes(query) ||
      n.regulations.some(r => r.toLowerCase().includes(query))
    );
  }
  
  res.json(filtered);
});

// GET a single privacy notice
router.get("/:id", (req: Request, res: Response) => {
  const notice = privacyNotices.find(n => n.id === req.params.id);
  if (!notice) {
    return res.status(404).json({ error: "Notice not found" });
  }
  res.json(notice);
});

// POST create a new privacy notice
router.post("/", (req: Request, res: Response) => {
  try {
    const validated = createNoticeSchema.parse(req.body);
    
    const newNotice: PrivacyNotice = {
      id: `pn-${Date.now()}`,
      name: validated.name,
      type: validated.type,
      status: "draft",
      version: "1.0",
      language: validated.language,
      content: validated.content,
      lastUpdated: new Date().toISOString(),
      nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      publishedLocations: [],
      viewCount: 0,
      regulations: validated.regulations || [],
    };
    
    privacyNotices.push(newNotice);
    res.status(201).json(newNotice);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to create notice" });
  }
});

// PATCH update a privacy notice
router.patch("/:id", (req: Request, res: Response) => {
  try {
    const index = privacyNotices.findIndex(n => n.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Notice not found" });
    }
    
    const validated = updateNoticeSchema.parse(req.body);
    const existing = privacyNotices[index];
    
    // If content changed, increment version
    const newVersion = validated.content && validated.content !== existing.content
      ? incrementVersion(existing.version)
      : existing.version;
    
    const updated: PrivacyNotice = {
      ...existing,
      ...validated,
      version: newVersion,
      lastUpdated: new Date().toISOString(),
    };
    
    privacyNotices[index] = updated;
    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to update notice" });
  }
});

// DELETE a privacy notice
router.delete("/:id", (req: Request, res: Response) => {
  const index = privacyNotices.findIndex(n => n.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Notice not found" });
  }
  privacyNotices.splice(index, 1);
  res.status(204).send();
});

// POST publish a notice
router.post("/:id/publish", (req: Request, res: Response) => {
  const index = privacyNotices.findIndex(n => n.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Notice not found" });
  }
  
  privacyNotices[index].status = "published";
  privacyNotices[index].lastUpdated = new Date().toISOString();
  res.json(privacyNotices[index]);
});

// POST record view
router.post("/:id/view", (req: Request, res: Response) => {
  const index = privacyNotices.findIndex(n => n.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Notice not found" });
  }
  
  privacyNotices[index].viewCount += 1;
  res.json({ viewCount: privacyNotices[index].viewCount });
});

// ==================== PROPERTY SCANNER ROUTES ====================

// GET all properties
router.get("/properties", (req: Request, res: Response) => {
  res.json(properties);
});

// GET a single property
router.get("/properties/:id", (req: Request, res: Response) => {
  const property = properties.find(p => p.id === req.params.id);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  res.json(property);
});

// POST add a new property
router.post("/properties", (req: Request, res: Response) => {
  try {
    const validated = createPropertySchema.parse(req.body);
    
    // Determine type based on URL format
    let type: "website" | "mobile_app" | "intranet" = "website";
    if (!validated.url.includes("://")) {
      type = "mobile_app";
    } else if (validated.url.includes("intranet") || validated.url.includes("internal")) {
      type = "intranet";
    }
    
    const newProperty: PropertyScan = {
      id: `prop-${Date.now()}`,
      url: validated.url,
      type: validated.type || type,
      lastScanned: new Date().toISOString(),
      status: "healthy",
      issues: [],
      noticesFound: 0,
      outdatedNotices: 0,
    };
    
    properties.push(newProperty);
    
    // Trigger initial scan (simulated)
    setTimeout(() => {
      const idx = properties.findIndex(p => p.id === newProperty.id);
      if (idx !== -1) {
        properties[idx].noticesFound = Math.floor(Math.random() * 4) + 1;
        properties[idx].lastScanned = new Date().toISOString();
      }
    }, 2000);
    
    res.status(201).json(newProperty);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to add property" });
  }
});

// POST scan a property
router.post("/properties/:id/scan", (req: Request, res: Response) => {
  const index = properties.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Property not found" });
  }
  
  // Simulate scan results
  const property = properties[index];
  property.lastScanned = new Date().toISOString();
  
  // Simulate finding issues
  const random = Math.random();
  if (random < 0.2) {
    property.status = "critical";
    property.issues = [
      { type: "missing", message: "Privacy policy link not found", severity: "high" },
    ];
    property.outdatedNotices = 1;
  } else if (random < 0.4) {
    property.status = "warning";
    property.issues = [
      { type: "outdated", message: "Policy last updated over 6 months ago", severity: "medium" },
    ];
    property.outdatedNotices = 1;
  } else {
    property.status = "healthy";
    property.issues = [];
    property.outdatedNotices = 0;
  }
  
  res.json({ message: "Scan completed", property });
});

// DELETE a property
router.delete("/properties/:id", (req: Request, res: Response) => {
  const index = properties.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Property not found" });
  }
  properties.splice(index, 1);
  res.status(204).send();
});

// ==================== KNOWN USERS ROUTES ====================

// GET known users
router.get("/known-users", (req: Request, res: Response) => {
  const { region, limit } = req.query;
  
  let filtered = [...knownUsers];
  
  if (region && typeof region === "string") {
    filtered = filtered.filter(u => u.region === region);
  }
  
  if (limit && typeof limit === "string") {
    filtered = filtered.slice(0, parseInt(limit, 10));
  }
  
  res.json(filtered);
});

// GET a single known user
router.get("/known-users/:id", (req: Request, res: Response) => {
  const user = knownUsers.find(u => u.id === req.params.id || u.identifier === req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

// POST record known user consent
router.post("/known-users", (req: Request, res: Response) => {
  try {
    const validated = recordKnownUserSchema.parse(req.body);
    
    // Check if user exists
    const existingIndex = knownUsers.findIndex(u => u.identifier === validated.identifier);
    
    if (existingIndex !== -1) {
      // Update existing user
      knownUsers[existingIndex].consentPreferences = {
        ...knownUsers[existingIndex].consentPreferences,
        ...validated.consentPreferences,
      };
      knownUsers[existingIndex].lastUpdated = new Date().toISOString();
      knownUsers[existingIndex].devices += 1;
      
      return res.json(knownUsers[existingIndex]);
    }
    
    // Create new user
    const newUser: KnownUser = {
      id: `ku-${Date.now()}`,
      identifier: validated.identifier,
      consentPreferences: validated.consentPreferences,
      lastUpdated: new Date().toISOString(),
      devices: 1,
      region: validated.region || "unknown",
    };
    
    knownUsers.push(newUser);
    res.status(201).json(newUser);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to record consent" });
  }
});

// PATCH update known user consent
router.patch("/known-users/:id", (req: Request, res: Response) => {
  const index = knownUsers.findIndex(u => u.id === req.params.id || u.identifier === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }
  
  const { consentPreferences } = req.body;
  if (consentPreferences && typeof consentPreferences === "object") {
    knownUsers[index].consentPreferences = {
      ...knownUsers[index].consentPreferences,
      ...consentPreferences,
    };
    knownUsers[index].lastUpdated = new Date().toISOString();
  }
  
  res.json(knownUsers[index]);
});

// ==================== GPC ROUTES ====================

// GET GPC statistics
router.get("/gpc-stats", (req: Request, res: Response) => {
  res.json({
    ...gpcStats,
    honorRate: gpcStats.detected > 0 
      ? Math.round((gpcStats.honored / gpcStats.detected) * 100) 
      : 100,
  });
});

// POST record GPC signal
router.post("/gpc-signal", (req: Request, res: Response) => {
  try {
    const validated = recordGPCSchema.parse(req.body);
    
    const signal: GPCSignal = {
      id: `gpc-${Date.now()}`,
      detected: validated.detected,
      honored: validated.honored ?? validated.detected, // Default to honoring if detected
      signalSource: validated.source || "browser",
      userAgent: validated.userAgent,
      timestamp: new Date().toISOString(),
    };
    
    gpcSignals.push(signal);
    
    // Update stats
    gpcStats.total += 1;
    if (validated.detected) {
      gpcStats.detected += 1;
      if (signal.honored) {
        gpcStats.honored += 1;
      }
    }
    
    res.status(201).json({ 
      recorded: true, 
      signal,
      stats: gpcStats,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: error.errors });
    }
    res.status(500).json({ error: "Failed to record GPC signal" });
  }
});

// GET recent GPC signals
router.get("/gpc-signals", (req: Request, res: Response) => {
  const { limit } = req.query;
  const count = limit ? parseInt(limit as string, 10) : 50;
  res.json(gpcSignals.slice(-count));
});

// ==================== LANGUAGES ROUTES ====================

// GET supported languages
router.get("/languages", (req: Request, res: Response) => {
  const { region } = req.query;
  
  let filtered = [...SUPPORTED_LANGUAGES];
  
  if (region && typeof region === "string") {
    filtered = filtered.filter(l => l.region === region);
  }
  
  res.json(filtered);
});

// GET language stats
router.get("/languages/stats", (req: Request, res: Response) => {
  const languageUsage = privacyNotices.reduce((acc, notice) => {
    acc[notice.language] = (acc[notice.language] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  res.json({
    totalSupported: SUPPORTED_LANGUAGES.length,
    languagesInUse: Object.keys(languageUsage).length,
    usage: languageUsage,
    byRegion: SUPPORTED_LANGUAGES.reduce((acc, lang) => {
      acc[lang.region] = (acc[lang.region] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  });
});

// POST detect language from headers
router.post("/languages/detect", (req: Request, res: Response) => {
  const acceptLanguage = req.headers["accept-language"] || "en";
  const preferredLang = acceptLanguage.split(",")[0].split("-")[0];
  
  const matched = SUPPORTED_LANGUAGES.find(l => 
    l.code === preferredLang || l.code.startsWith(preferredLang)
  );
  
  res.json({
    detected: preferredLang,
    matched: matched || SUPPORTED_LANGUAGES[0],
    supported: !!matched,
  });
});

export default router;
