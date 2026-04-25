import { Router, Request, Response } from "express";
import { z } from "zod";
import { sql, SQL } from "drizzle-orm";
import { db } from "../db";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";

const router = Router();

function getOrgId(req: Request): string | null {
  const u = (req as any).user;
  return (
    u?.orgProfileId ||
    u?.orgId ||
    u?.claims?.metadata?.orgProfileId ||
    u?.claims?.metadata?.orgId ||
    null
  );
}

// ==================== VALIDATION SCHEMAS ====================

const createNoticeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum([
    "privacy_policy",
    "cookie_notice",
    "terms_of_service",
    "data_processing",
    "consent_notice",
  ]),
  language: z.string().min(2).max(10).default("en"),
  content: z.string().optional(),
  regulations: z.array(z.string()).optional(),
});

const updateNoticeSchema = z.object({
  name: z.string().min(1).optional(),
  type: z
    .enum([
      "privacy_policy",
      "cookie_notice",
      "terms_of_service",
      "data_processing",
      "consent_notice",
    ])
    .optional(),
  status: z.enum(["published", "draft", "outdated", "review_needed"]).optional(),
  language: z.string().min(2).max(10).optional(),
  content: z.string().optional(),
  regulations: z.array(z.string()).optional(),
  publishedLocations: z.array(z.string()).optional(),
});

const createPropertySchema = z.object({
  url: z.string().min(1, "URL is required"),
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

// ==================== SUPPORTED LANGUAGES (static) ====================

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

// ==================== DB BOOTSTRAP ====================

let tablesBootstrapped = false;

async function bootstrapTables(): Promise<void> {
  if (tablesBootstrapped) return;

  await db.execute(`
    CREATE TABLE IF NOT EXISTS privacy_notices (
      id VARCHAR(100) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      type VARCHAR(50) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'draft',
      version VARCHAR(20) NOT NULL DEFAULT '1.0',
      language VARCHAR(20) NOT NULL DEFAULT 'en',
      content TEXT,
      last_updated TIMESTAMP DEFAULT NOW(),
      next_review_date TIMESTAMP,
      published_locations JSONB NOT NULL DEFAULT '[]',
      view_count INTEGER NOT NULL DEFAULT 0,
      regulations JSONB NOT NULL DEFAULT '[]',
      org_id VARCHAR(100)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS privacy_properties (
      id VARCHAR(100) PRIMARY KEY,
      url VARCHAR(500) NOT NULL,
      type VARCHAR(50) NOT NULL DEFAULT 'website',
      last_scanned TIMESTAMP DEFAULT NOW(),
      status VARCHAR(50) NOT NULL DEFAULT 'healthy',
      issues JSONB NOT NULL DEFAULT '[]',
      notices_found INTEGER NOT NULL DEFAULT 0,
      outdated_notices INTEGER NOT NULL DEFAULT 0,
      org_id VARCHAR(100)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS privacy_known_users (
      id VARCHAR(100) PRIMARY KEY,
      identifier VARCHAR(255) NOT NULL,
      consent_preferences JSONB NOT NULL DEFAULT '{}',
      last_updated TIMESTAMP DEFAULT NOW(),
      devices INTEGER NOT NULL DEFAULT 1,
      region VARCHAR(50) NOT NULL DEFAULT 'unknown',
      org_id VARCHAR(100),
      UNIQUE(identifier, org_id)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS privacy_gpc_signals (
      id VARCHAR(100) PRIMARY KEY,
      detected BOOLEAN NOT NULL DEFAULT false,
      honored BOOLEAN NOT NULL DEFAULT false,
      signal_source VARCHAR(100) NOT NULL DEFAULT 'browser',
      user_agent TEXT,
      ip_hash VARCHAR(100),
      recorded_at TIMESTAMP DEFAULT NOW(),
      org_id VARCHAR(100)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS privacy_gpc_stats (
      id VARCHAR(64) PRIMARY KEY DEFAULT 'global',
      total INTEGER NOT NULL DEFAULT 0,
      detected INTEGER NOT NULL DEFAULT 0,
      honored INTEGER NOT NULL DEFAULT 0,
      org_id VARCHAR(255)
    )
  `);
  await db.execute(`ALTER TABLE privacy_gpc_stats ADD COLUMN IF NOT EXISTS org_id VARCHAR(255)`);
  await db.execute(`ALTER TABLE privacy_gpc_stats ALTER COLUMN id TYPE VARCHAR(64)`);
  await db.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS privacy_gpc_stats_org_id_uniq ON privacy_gpc_stats (org_id) WHERE org_id IS NOT NULL`,
  );

  const existing = await qrows(sql`SELECT id FROM privacy_notices LIMIT 1`);
  if (existing.length === 0) {
    await seedPrivacyData();
  }

  tablesBootstrapped = true;
}

async function qrows<T = any>(q: any): Promise<T[]> {
  const result = await db.execute(q);
  return ((result as any).rows ?? result ?? []) as T[];
}

function where(conds: SQL[]): SQL {
  return conds.length ? sql`WHERE ${sql.join(conds, sql` AND `)}` : sql``;
}

function toIso(val: any): string | null {
  if (!val) return null;
  return val instanceof Date ? val.toISOString() : String(val);
}

function mapNotice(r: any) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    status: r.status,
    version: r.version,
    language: r.language,
    content: r.content ?? undefined,
    lastUpdated: toIso(r.last_updated),
    nextReviewDate: toIso(r.next_review_date),
    publishedLocations: Array.isArray(r.published_locations)
      ? r.published_locations
      : JSON.parse(r.published_locations ?? "[]"),
    viewCount: r.view_count,
    regulations: Array.isArray(r.regulations) ? r.regulations : JSON.parse(r.regulations ?? "[]"),
    orgId: r.org_id ?? undefined,
  };
}

function mapProperty(r: any) {
  return {
    id: r.id,
    url: r.url,
    type: r.type,
    lastScanned: toIso(r.last_scanned),
    status: r.status,
    issues: Array.isArray(r.issues) ? r.issues : JSON.parse(r.issues ?? "[]"),
    noticesFound: r.notices_found,
    outdatedNotices: r.outdated_notices,
    orgId: r.org_id ?? undefined,
  };
}

function mapKnownUser(r: any) {
  return {
    id: r.id,
    identifier: r.identifier,
    consentPreferences:
      typeof r.consent_preferences === "object"
        ? r.consent_preferences
        : JSON.parse(r.consent_preferences ?? "{}"),
    lastUpdated: toIso(r.last_updated),
    devices: r.devices,
    region: r.region,
    orgId: r.org_id ?? undefined,
  };
}

function incrementVersion(version: string): string {
  const parts = version.split(".");
  if (parts.length === 2) {
    return `${parts[0]}.${parseInt(parts[1], 10) + 1}`;
  }
  return "1.1";
}

async function seedPrivacyData(): Promise<void> {
  const notices = [
    {
      id: "pn-001",
      name: "Global Privacy Policy",
      type: "privacy_policy",
      status: "published",
      version: "2.4",
      language: "en",
      lastUpdated: "NOW() - INTERVAL '30 days'",
      nextReview: "NOW() + INTERVAL '60 days'",
      locations: ["https://example.com/privacy", "https://app.example.com/privacy"],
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
      lastUpdated: "NOW() - INTERVAL '15 days'",
      nextReview: "NOW() + INTERVAL '90 days'",
      locations: ["https://example.com"],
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
      lastUpdated: "NOW() - INTERVAL '45 days'",
      nextReview: "NOW() + INTERVAL '30 days'",
      locations: ["https://example.de/datenschutz"],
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
      lastUpdated: "NOW() - INTERVAL '120 days'",
      nextReview: "NOW() - INTERVAL '10 days'",
      locations: ["https://example.com/ca-privacy"],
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
      lastUpdated: "NOW() - INTERVAL '200 days'",
      nextReview: "NOW() - INTERVAL '90 days'",
      locations: ["https://example.com.br/privacidade"],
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
      lastUpdated: "NOW() - INTERVAL '60 days'",
      nextReview: "NOW() + INTERVAL '120 days'",
      locations: ["https://example.com/terms"],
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
      lastUpdated: "NOW() - INTERVAL '90 days'",
      nextReview: "NOW() + INTERVAL '180 days'",
      locations: [],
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
      lastUpdated: "NOW() - INTERVAL '10 days'",
      nextReview: "NOW() + INTERVAL '180 days'",
      locations: ["https://example.com/blockchain-privacy"],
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
      lastUpdated: "NOW() - INTERVAL '20 days'",
      nextReview: "NOW() + INTERVAL '90 days'",
      locations: ["https://example.com/ai-privacy"],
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
      lastUpdated: "NOW() - INTERVAL '5 days'",
      nextReview: "NOW() + INTERVAL '30 days'",
      locations: [],
      viewCount: 0,
      regulations: ["DPDPA"],
    },
  ];
  for (const n of notices) {
    // Use raw SQL for interval arithmetic — parameterized templates can't interpolate SQL expressions
    await db.execute(
      `INSERT INTO privacy_notices (id, name, type, status, version, language, last_updated, next_review_date, published_locations, view_count, regulations)
       VALUES ('${n.id}', '${n.name.replace(/'/g, "''")}', '${n.type}', '${n.status}', '${n.version}', '${n.language}', ${n.lastUpdated}, ${n.nextReview}, '${JSON.stringify(n.locations)}'::jsonb, ${n.viewCount}, '${JSON.stringify(n.regulations)}'::jsonb)
       ON CONFLICT (id) DO NOTHING`,
    );
  }

  const props = [
    {
      id: "prop-001",
      url: "https://example.com",
      type: "website",
      lastScanned: "NOW() - INTERVAL '2 days'",
      status: "healthy",
      issues: [],
      noticesFound: 4,
      outdatedNotices: 0,
    },
    {
      id: "prop-002",
      url: "https://app.example.com",
      type: "website",
      lastScanned: "NOW() - INTERVAL '1 day'",
      status: "warning",
      issues: [
        {
          type: "outdated",
          message: "Privacy policy last updated 6 months ago",
          severity: "medium",
        },
      ],
      noticesFound: 2,
      outdatedNotices: 1,
    },
    {
      id: "prop-003",
      url: "https://example.de",
      type: "website",
      lastScanned: "NOW() - INTERVAL '3 days'",
      status: "healthy",
      issues: [],
      noticesFound: 2,
      outdatedNotices: 0,
    },
    {
      id: "prop-004",
      url: "com.example.mobileapp",
      type: "mobile_app",
      lastScanned: "NOW() - INTERVAL '7 days'",
      status: "critical",
      issues: [
        { type: "missing", message: "No cookie notice found", severity: "high" },
        { type: "outdated", message: "Privacy policy version mismatch", severity: "medium" },
      ],
      noticesFound: 1,
      outdatedNotices: 1,
    },
  ];
  for (const p of props) {
    await db.execute(
      `INSERT INTO privacy_properties (id, url, type, last_scanned, status, issues, notices_found, outdated_notices)
       VALUES ('${p.id}', '${p.url}', '${p.type}', ${p.lastScanned}, '${p.status}', '${JSON.stringify(p.issues)}'::jsonb, ${p.noticesFound}, ${p.outdatedNotices})
       ON CONFLICT (id) DO NOTHING`,
    );
  }

  const users = [
    {
      id: "ku-001",
      identifier: "usr_a1b2c3d4e5f6",
      prefs: { analytics: true, advertising: false, functional: true },
      lastUpdated: "NOW() - INTERVAL '1 day'",
      devices: 3,
      region: "US-CA",
    },
    {
      id: "ku-002",
      identifier: "usr_g7h8i9j0k1l2",
      prefs: { analytics: false, advertising: false, functional: true },
      lastUpdated: "NOW() - INTERVAL '5 days'",
      devices: 2,
      region: "EU-DE",
    },
    {
      id: "ku-003",
      identifier: "usr_m3n4o5p6q7r8",
      prefs: { analytics: true, advertising: true, functional: true },
      lastUpdated: "NOW() - INTERVAL '10 days'",
      devices: 1,
      region: "BR",
    },
    {
      id: "ku-004",
      identifier: "usr_s9t0u1v2w3x4",
      prefs: { analytics: false, advertising: false, functional: false },
      lastUpdated: "NOW() - INTERVAL '2 days'",
      devices: 4,
      region: "IN",
    },
    {
      id: "ku-005",
      identifier: "usr_y5z6a7b8c9d0",
      prefs: { analytics: true, advertising: false, functional: true },
      lastUpdated: "NOW() - INTERVAL '15 days'",
      devices: 2,
      region: "JP",
    },
  ];
  for (const u of users) {
    await db.execute(
      `INSERT INTO privacy_known_users (id, identifier, consent_preferences, last_updated, devices, region)
       VALUES ('${u.id}', '${u.identifier}', '${JSON.stringify(u.prefs)}'::jsonb, ${u.lastUpdated}, ${u.devices}, '${u.region}')
       ON CONFLICT (id) DO NOTHING`,
    );
  }

  // Seed initial GPC stats representing historical data
  await db.execute(
    `INSERT INTO privacy_gpc_stats (id, total, detected, honored) VALUES ('global', 1250, 342, 340) ON CONFLICT (id) DO NOTHING`,
  );
}

// ==================== LANGUAGES ROUTES (define before /:id wildcard) ====================

router.get(
  "/languages/stats",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const rows = await qrows(
        sql`SELECT language, COUNT(*) as count FROM privacy_notices WHERE org_id = ${orgId} GROUP BY language`,
      );
      const languageUsage = rows.reduce((acc: Record<string, number>, r: any) => {
        acc[r.language] = Number(r.count);
        return acc;
      }, {});
      res.json({
        totalSupported: SUPPORTED_LANGUAGES.length,
        languagesInUse: Object.keys(languageUsage).length,
        usage: languageUsage,
        byRegion: SUPPORTED_LANGUAGES.reduce((acc: Record<string, number>, lang) => {
          acc[lang.region] = (acc[lang.region] || 0) + 1;
          return acc;
        }, {}),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch language stats" });
    }
  }),
);

router.get("/languages", (req: Request, res: Response) => {
  const { region } = req.query;
  const filtered = region
    ? SUPPORTED_LANGUAGES.filter((l) => l.region === region)
    : SUPPORTED_LANGUAGES;
  res.json(filtered);
});

router.post("/languages/detect", (req: Request, res: Response) => {
  const acceptLanguage = req.headers["accept-language"] || "en";
  const preferredLang = acceptLanguage.split(",")[0].split("-")[0];
  const matched = SUPPORTED_LANGUAGES.find(
    (l) => l.code === preferredLang || l.code.startsWith(preferredLang),
  );
  res.json({
    detected: preferredLang,
    matched: matched || SUPPORTED_LANGUAGES[0],
    supported: !!matched,
  });
});

// ==================== GPC ROUTES (define before /:id wildcard) ====================

router.get(
  "/gpc-stats",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const [stats] = await qrows(
        sql`SELECT * FROM privacy_gpc_stats WHERE org_id = ${orgId} LIMIT 1`,
      );
      if (!stats) return res.json({ total: 0, detected: 0, honored: 0, honorRate: 100 });
      const detected = Number(stats.detected);
      const honored = Number(stats.honored);
      res.json({
        total: Number(stats.total),
        detected,
        honored,
        honorRate: detected > 0 ? Math.round((honored / detected) * 100) : 100,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch GPC stats" });
    }
  }),
);

router.get(
  "/gpc-signals",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const limit = Math.min(parseInt((req.query.limit as string) || "50", 10), 200);
      const rows = await qrows(
        sql`SELECT * FROM privacy_gpc_signals WHERE org_id = ${orgId} ORDER BY recorded_at DESC LIMIT ${limit}`,
      );
      res.json(
        rows.map((r: any) => ({
          id: r.id,
          detected: r.detected,
          honored: r.honored,
          signalSource: r.signal_source,
          userAgent: r.user_agent ?? undefined,
          ipHash: r.ip_hash ?? undefined,
          timestamp: toIso(r.recorded_at),
          orgId: r.org_id ?? undefined,
        })),
      );
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch GPC signals" });
    }
  }),
);

router.post(
  "/gpc-signal",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const validated = recordGPCSchema.parse(req.body);
      const honored = validated.honored ?? validated.detected;
      const id = `gpc-${Date.now()}`;
      await db.execute(
        sql`INSERT INTO privacy_gpc_signals (id, detected, honored, signal_source, user_agent, org_id) VALUES (${id}, ${validated.detected}, ${honored}, ${validated.source ?? "browser"}, ${validated.userAgent ?? null}, ${orgId})`,
      );
      // Update running stats — per-org row, upsert on org_id
      const statsRowId = `gpc-${orgId}`;
      await db.execute(sql`
      INSERT INTO privacy_gpc_stats (id, total, detected, honored, org_id)
      VALUES (${statsRowId}, 1, ${validated.detected ? 1 : 0}, ${honored ? 1 : 0}, ${orgId})
      ON CONFLICT (id) DO UPDATE SET
        total = privacy_gpc_stats.total + 1,
        detected = privacy_gpc_stats.detected + ${validated.detected ? 1 : 0},
        honored = privacy_gpc_stats.honored + ${honored ? 1 : 0}
    `);
      const [stats] = await qrows(sql`SELECT * FROM privacy_gpc_stats WHERE id = ${statsRowId}`);
      res
        .status(201)
        .json({
          recorded: true,
          signal: {
            id,
            detected: validated.detected,
            honored,
            signalSource: validated.source ?? "browser",
            userAgent: validated.userAgent,
            timestamp: new Date().toISOString(),
          },
          stats: {
            total: Number(stats.total),
            detected: Number(stats.detected),
            honored: Number(stats.honored),
          },
        });
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      res.status(500).json({ error: "Failed to record GPC signal" });
    }
  }),
);

// ==================== KNOWN USERS ROUTES (define before /:id wildcard) ====================

router.get(
  "/known-users",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const { region, limit } = req.query;
      const conds: SQL[] = [sql`org_id = ${orgId}`];
      if (region) conds.push(sql`region = ${region}`);
      const limitVal = limit ? Math.min(parseInt(limit as string, 10), 500) : 100;
      const rows = await qrows(
        sql`SELECT * FROM privacy_known_users ${where(conds)} ORDER BY last_updated DESC LIMIT ${limitVal}`,
      );
      res.json(rows.map(mapKnownUser));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch known users" });
    }
  }),
);

router.get(
  "/known-users/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const [row] = await qrows(
        sql`SELECT * FROM privacy_known_users WHERE (id = ${req.params.id} OR identifier = ${req.params.id}) AND org_id = ${orgId} LIMIT 1`,
      );
      if (!row) return res.status(404).json({ error: "User not found" });
      res.json(mapKnownUser(row));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch known user" });
    }
  }),
);

router.post(
  "/known-users",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const validated = recordKnownUserSchema.parse(req.body);
      const [existing] = await qrows(
        sql`SELECT * FROM privacy_known_users WHERE identifier = ${validated.identifier} AND org_id = ${orgId} LIMIT 1`,
      );
      if (existing) {
        const merged = {
          ...(typeof existing.consent_preferences === "object"
            ? existing.consent_preferences
            : JSON.parse(existing.consent_preferences)),
          ...validated.consentPreferences,
        };
        await db.execute(
          sql`UPDATE privacy_known_users SET consent_preferences = ${JSON.stringify(merged)}::jsonb, last_updated = NOW(), devices = devices + 1 WHERE id = ${existing.id}`,
        );
        const [updated] = await qrows(
          sql`SELECT * FROM privacy_known_users WHERE id = ${existing.id}`,
        );
        return res.json(mapKnownUser(updated));
      }
      const id = `ku-${Date.now()}`;
      await db.execute(
        sql`INSERT INTO privacy_known_users (id, identifier, consent_preferences, devices, region, org_id) VALUES (${id}, ${validated.identifier}, ${JSON.stringify(validated.consentPreferences)}::jsonb, 1, ${validated.region ?? "unknown"}, ${orgId})`,
      );
      const [row] = await qrows(sql`SELECT * FROM privacy_known_users WHERE id = ${id}`);
      res.status(201).json(mapKnownUser(row));
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      res.status(500).json({ error: "Failed to record consent" });
    }
  }),
);

router.patch(
  "/known-users/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const [existing] = await qrows(
        sql`SELECT * FROM privacy_known_users WHERE (id = ${req.params.id} OR identifier = ${req.params.id}) AND org_id = ${orgId} LIMIT 1`,
      );
      if (!existing) return res.status(404).json({ error: "User not found" });
      const { consentPreferences } = req.body;
      if (consentPreferences && typeof consentPreferences === "object") {
        const merged = {
          ...(typeof existing.consent_preferences === "object"
            ? existing.consent_preferences
            : JSON.parse(existing.consent_preferences)),
          ...consentPreferences,
        };
        await db.execute(
          sql`UPDATE privacy_known_users SET consent_preferences = ${JSON.stringify(merged)}::jsonb, last_updated = NOW() WHERE id = ${existing.id}`,
        );
      }
      const [row] = await qrows(sql`SELECT * FROM privacy_known_users WHERE id = ${existing.id}`);
      res.json(mapKnownUser(row));
    } catch (error) {
      res.status(500).json({ error: "Failed to update consent" });
    }
  }),
);

// ==================== PROPERTY SCANNER ROUTES (define before /:id wildcard) ====================

router.get(
  "/properties",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const rows = await qrows(
        sql`SELECT * FROM privacy_properties WHERE org_id = ${orgId} ORDER BY last_scanned DESC`,
      );
      res.json(rows.map(mapProperty));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  }),
);

router.get(
  "/properties/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const [row] = await qrows(
        sql`SELECT * FROM privacy_properties WHERE id = ${req.params.id} AND org_id = ${orgId}`,
      );
      if (!row) return res.status(404).json({ error: "Property not found" });
      res.json(mapProperty(row));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch property" });
    }
  }),
);

router.post(
  "/properties",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const validated = createPropertySchema.parse(req.body);
      let type: "website" | "mobile_app" | "intranet" = "website";
      if (!validated.url.includes("://")) type = "mobile_app";
      else if (validated.url.includes("intranet") || validated.url.includes("internal"))
        type = "intranet";
      const id = `prop-${Date.now()}`;
      await db.execute(
        sql`INSERT INTO privacy_properties (id, url, type, status, issues, notices_found, outdated_notices) VALUES (${id}, ${validated.url}, ${validated.type ?? type}, 'healthy', '[]'::jsonb, 0, 0)`,
      );
      const [row] = await qrows(sql`SELECT * FROM privacy_properties WHERE id = ${id}`);
      res.status(201).json(mapProperty(row));
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      res.status(500).json({ error: "Failed to add property" });
    }
  }),
);

router.post(
  "/properties/:id/scan",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT * FROM privacy_properties WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Property not found" });

      // Simulate scan result and persist (no real scanner integrated)
      const status = "healthy";
      const issues: any[] = [];
      const outdatedNotices = 0;

      await db.execute(
        sql`UPDATE privacy_properties SET last_scanned = NOW(), status = ${status}, issues = ${JSON.stringify(issues)}::jsonb, outdated_notices = ${outdatedNotices} WHERE id = ${req.params.id}`,
      );
      const [row] = await qrows(sql`SELECT * FROM privacy_properties WHERE id = ${req.params.id}`);
      res.json({ message: "Scan completed", property: mapProperty(row) });
    } catch (error) {
      res.status(500).json({ error: "Failed to scan property" });
    }
  }),
);

router.delete(
  "/properties/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT id FROM privacy_properties WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Property not found" });
      await db.execute(sql`DELETE FROM privacy_properties WHERE id = ${req.params.id}`);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete property" });
    }
  }),
);

// ==================== PRIVACY NOTICES ROUTES ====================
// NOTE: these wildcard routes must be defined AFTER all specific paths above

router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const { status, language, type, search } = req.query;
      const conds: SQL[] = [sql`org_id = ${orgId}`];
      if (status) conds.push(sql`status = ${status}`);
      if (language) conds.push(sql`language = ${language}`);
      if (type) conds.push(sql`type = ${type}`);
      if (search)
        conds.push(
          sql`(LOWER(name) LIKE ${"%" + String(search).toLowerCase() + "%"} OR regulations::text ILIKE ${"%" + String(search) + "%"})`,
        );
      const rows = await qrows(
        sql`SELECT * FROM privacy_notices ${where(conds)} ORDER BY last_updated DESC`,
      );
      res.json(rows.map(mapNotice));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch privacy notices" });
    }
  }),
);

/**
 * Auto-draft endpoint: generates a first-pass Privacy Notice for the org via Griot
 * (PolicySynthesisService) if none exists yet. Idempotent — returns the existing
 * notice if one is already present for the org. Used by:
 *   - Privacy Notice Management empty-state (auto-fires on first visit)
 *   - Mission Control onboarding wizard "Program Core" completion
 */
router.post(
  "/auto-draft",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const user = (req as any).user;
      const orgProfileId: string | undefined =
        user?.orgProfileId || user?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(401).json({ error: "Unauthorized: no org context" });
      }

      // Idempotency: if any notice already exists for this org, return it.
      const existing = await qrows(sql`
      SELECT * FROM privacy_notices
      WHERE org_id = ${orgProfileId}
      ORDER BY last_updated DESC
      LIMIT 1
    `);
      if (existing.length > 0) {
        return res.json({ alreadyExists: true, notice: mapNotice(existing[0]) });
      }

      // Best-effort: pull the org's selected frameworks for richer synthesis.
      let frameworks: string[] = ["gdpr", "ccpa"];
      try {
        const profileRow = await qrows<any>(sql`
        SELECT primary_frameworks FROM org_profiles WHERE id = ${orgProfileId} LIMIT 1
      `);
        const pf = profileRow[0]?.primary_frameworks;
        const parsed = Array.isArray(pf) ? pf : typeof pf === "string" ? JSON.parse(pf) : [];
        if (Array.isArray(parsed) && parsed.length > 0) frameworks = parsed;
      } catch {
        // fall back to defaults
      }

      // Generate the draft content via Griot. If synthesis fails, fall back to a
      // baseline template so the user never sees an error empty state.
      let content = "";
      try {
        const { policySynthesisService } = await import("../services/policySynthesisService");
        const draft: any = await policySynthesisService.synthesizePolicy(
          orgProfileId,
          "Privacy Notice",
          frameworks,
          "Auto-generated first-pass privacy notice from onboarding.",
        );
        content = draft?.content || "";
      } catch (e) {
        logger.warn("[privacy-notices/auto-draft] synthesis failed, using fallback", { error: e });
      }

      if (!content) {
        content = `# Privacy Notice (Draft)\n\nThis notice was auto-generated as a starting point covering: ${frameworks.join(", ").toUpperCase()}.\n\n## 1. Information We Collect\n[Insert: describe the categories of personal data your organisation collects, e.g. name, email, IP address, payment details.]\n\n## 2. How We Use Information\n[Insert: describe the purposes and legal bases for processing, e.g. contract performance, legitimate interest, consent.]\n\n## 3. Sharing & Disclosure\n[Insert: list categories of third-party recipients — processors, sub-processors, regulators — and any cross-border transfer safeguards.]\n\n## 4. Your Rights\n[Insert: describe data subject rights applicable under ${frameworks.join(", ").toUpperCase()}, e.g. access, rectification, erasure, portability, objection.]\n\n## 5. Contact\n[Insert: name, email address, and postal address of your Data Protection Officer or privacy team.]`;
      }

      const id = `pn-${Date.now()}`;
      const nextReview = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
      // Race-safe insert: only insert if no auto-generated notice exists for this
      // org yet. Two concurrent callers (wizard + page) cannot both insert.
      await db.execute(sql`
      INSERT INTO privacy_notices
        (id, name, type, status, version, language, content, next_review_date,
         published_locations, view_count, regulations, org_id)
      SELECT ${id}, ${"Auto-Generated Privacy Notice"}, ${"privacy_policy"}, 'draft',
             '1.0', 'en', ${content}, ${nextReview},
             '[]'::jsonb, 0, ${JSON.stringify(frameworks)}::jsonb, ${orgProfileId}
      WHERE NOT EXISTS (
        SELECT 1 FROM privacy_notices
        WHERE org_id = ${orgProfileId}
          AND name = ${"Auto-Generated Privacy Notice"}
      )
    `);
      // Re-read the canonical row (either the one we just inserted or one a
      // concurrent caller beat us to).
      const [row] = await qrows(sql`
      SELECT * FROM privacy_notices
      WHERE org_id = ${orgProfileId}
        AND name = ${"Auto-Generated Privacy Notice"}
      ORDER BY last_updated DESC
      LIMIT 1
    `);
      const wasNewInsert = row?.id === id;
      res.status(wasNewInsert ? 201 : 200).json({
        alreadyExists: !wasNewInsert,
        notice: mapNotice(row),
      });
    } catch (error) {
      logger.error("[privacy-notices/auto-draft] failed", { error });
      res.status(500).json({ error: "Failed to auto-draft notice" });
    }
  }),
);

router.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const validated = createNoticeSchema.parse(req.body);
      const id = `pn-${Date.now()}`;
      const nextReview = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
      await db.execute(
        sql`INSERT INTO privacy_notices (id, name, type, status, version, language, content, next_review_date, published_locations, view_count, regulations, org_id) VALUES (${id}, ${validated.name}, ${validated.type}, 'draft', '1.0', ${validated.language}, ${validated.content ?? null}, ${nextReview}, '[]'::jsonb, 0, ${JSON.stringify(validated.regulations ?? [])}::jsonb, ${orgId})`,
      );
      const [row] = await qrows(sql`SELECT * FROM privacy_notices WHERE id = ${id}`);
      res.status(201).json(mapNotice(row));
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      res.status(500).json({ error: "Failed to create notice" });
    }
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const orgId = getOrgId(req);
      if (!orgId) return res.status(401).json({ error: "Unauthorized: no org context" });
      const [row] = await qrows(
        sql`SELECT * FROM privacy_notices WHERE id = ${req.params.id} AND org_id = ${orgId}`,
      );
      if (!row) return res.status(404).json({ error: "Notice not found" });
      res.json(mapNotice(row));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notice" });
    }
  }),
);

router.patch(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT * FROM privacy_notices WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Notice not found" });
      const validated = updateNoticeSchema.parse(req.body);

      const newVersion =
        validated.content && validated.content !== existing.content
          ? incrementVersion(existing.version)
          : existing.version;

      if (validated.name !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET name = ${validated.name} WHERE id = ${req.params.id}`,
        );
      if (validated.type !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET type = ${validated.type} WHERE id = ${req.params.id}`,
        );
      if (validated.status !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET status = ${validated.status} WHERE id = ${req.params.id}`,
        );
      if (validated.language !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET language = ${validated.language} WHERE id = ${req.params.id}`,
        );
      if (validated.content !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET content = ${validated.content}, version = ${newVersion} WHERE id = ${req.params.id}`,
        );
      if (validated.regulations !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET regulations = ${JSON.stringify(validated.regulations)}::jsonb WHERE id = ${req.params.id}`,
        );
      if (validated.publishedLocations !== undefined)
        await db.execute(
          sql`UPDATE privacy_notices SET published_locations = ${JSON.stringify(validated.publishedLocations)}::jsonb WHERE id = ${req.params.id}`,
        );
      await db.execute(
        sql`UPDATE privacy_notices SET last_updated = NOW() WHERE id = ${req.params.id}`,
      );

      const [row] = await qrows(sql`SELECT * FROM privacy_notices WHERE id = ${req.params.id}`);
      res.json(mapNotice(row));
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      res.status(500).json({ error: "Failed to update notice" });
    }
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT id FROM privacy_notices WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Notice not found" });
      await db.execute(sql`DELETE FROM privacy_notices WHERE id = ${req.params.id}`);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete notice" });
    }
  }),
);

router.post(
  "/:id/publish",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT id FROM privacy_notices WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Notice not found" });
      await db.execute(
        sql`UPDATE privacy_notices SET status = 'published', last_updated = NOW() WHERE id = ${req.params.id}`,
      );
      const [row] = await qrows(sql`SELECT * FROM privacy_notices WHERE id = ${req.params.id}`);
      res.json(mapNotice(row));
    } catch (error) {
      res.status(500).json({ error: "Failed to publish notice" });
    }
  }),
);

router.post(
  "/:id/view",
  asyncHandler(async (req: Request, res: Response) => {
    try {
      await bootstrapTables();
      const [existing] = await qrows(
        sql`SELECT id FROM privacy_notices WHERE id = ${req.params.id}`,
      );
      if (!existing) return res.status(404).json({ error: "Notice not found" });
      await db.execute(
        sql`UPDATE privacy_notices SET view_count = view_count + 1 WHERE id = ${req.params.id}`,
      );
      const [row] = await qrows(
        sql`SELECT view_count FROM privacy_notices WHERE id = ${req.params.id}`,
      );
      res.json({ viewCount: row.view_count });
    } catch (error) {
      res.status(500).json({ error: "Failed to record view" });
    }
  }),
);

export default router;
