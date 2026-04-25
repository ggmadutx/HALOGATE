import crypto from "crypto";
import { storage } from "../storage";
import type {
  TrustCenterConfig,
  InsertTrustCenterConfig,
  TrustCenterPublication,
} from "@shared/schema";

export interface TrustCenterPublishConfig {
  displayName?: string;
  description?: string;
  logoUrl?: string;
  primaryColor?: string;
  sectionsEnabled?: {
    security_overview?: boolean;
    compliance_status?: boolean;
    certifications?: boolean;
    data_handling?: boolean;
    contact_info?: boolean;
  };
  securityEmail?: string;
  privacyEmail?: string;
  customSlug?: string;
}

export interface TrustCenterPublicationContent {
  organization: {
    name: string;
    description: string;
    securityEmail?: string;
  };
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    status: string;
    expiresAt?: string;
  }>;
  documents: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    fileUrl?: string;
    updatedAt: string;
  }>;
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
  }>;
}

function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 50);
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 50);
}

async function generateUniqueSlug(baseName: string): Promise<string> {
  const slug = generateSlug(baseName);
  let counter = 0;

  while (true) {
    const candidateSlug = counter === 0 ? slug : `${slug}-${counter}`;
    const existing = await storage.getTrustCenterConfigBySlug(candidateSlug);
    if (!existing) {
      return candidateSlug;
    }
    counter++;
    if (counter > 100) {
      return `${slug}-${Date.now()}`;
    }
  }
}

// Ensure slug uniqueness with retry logic for concurrent requests
async function ensureUniqueSlugWithRetry(
  slug: string,
  excludeOrgId: string,
  maxRetries: number = 3,
): Promise<string> {
  let currentSlug = slug;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const existingConfig = await storage.getTrustCenterConfigBySlug(currentSlug);
    if (!existingConfig || existingConfig.orgProfileId === excludeOrgId) {
      return currentSlug;
    }
    // Add random suffix to make unique
    const randomSuffix = crypto.randomBytes(3).toString("hex").slice(0, 4);
    currentSlug = `${slug.slice(0, 44)}-${randomSuffix}`;
  }
  // Final fallback: timestamp-based slug
  return `${slug.slice(0, 36)}-${Date.now()}`;
}

export const trustCenterService = {
  async getTrustCenterConfig(orgProfileId: string): Promise<TrustCenterConfig | null> {
    const config = await storage.getTrustCenterConfig(orgProfileId);
    return config || null;
  },

  async updateTrustCenterConfig(
    orgProfileId: string,
    updates: Partial<TrustCenterPublishConfig>,
  ): Promise<TrustCenterConfig> {
    // Sanitize customSlug if provided, with uniqueness retry for concurrent requests
    let finalSlug: string | undefined;
    if (updates.customSlug) {
      const sanitizedSlug = sanitizeSlug(updates.customSlug);
      // If sanitization results in empty or too short slug, regenerate from company name
      if (sanitizedSlug.length < 3) {
        const orgProfile = await storage.getOrgProfile(orgProfileId);
        finalSlug = await generateUniqueSlug(orgProfile?.name || "organization");
      } else {
        // Ensure uniqueness with retry logic for concurrent requests
        finalSlug = await ensureUniqueSlugWithRetry(sanitizedSlug, orgProfileId);
      }
    }

    const existing = await storage.getTrustCenterConfig(orgProfileId);

    if (existing) {
      const updated = await storage.updateTrustCenterConfig(orgProfileId, {
        displayName: updates.displayName,
        description: updates.description,
        logoUrl: updates.logoUrl,
        primaryColor: updates.primaryColor,
        sectionsEnabled: updates.sectionsEnabled,
        securityEmail: updates.securityEmail,
        privacyEmail: updates.privacyEmail,
        customSlug: finalSlug,
      });
      return updated!;
    }

    const orgProfile = await storage.getOrgProfile(orgProfileId);
    const companyName = orgProfile?.name || "Organization";
    const slug = finalSlug || (await generateUniqueSlug(companyName));

    return storage.createTrustCenterConfig({
      orgProfileId,
      displayName: updates.displayName || companyName,
      description: updates.description || "",
      logoUrl: updates.logoUrl,
      primaryColor: updates.primaryColor || "#64FFDA",
      sectionsEnabled: updates.sectionsEnabled || {
        security_overview: true,
        compliance_status: true,
        certifications: true,
        data_handling: true,
        contact_info: true,
      },
      securityEmail: updates.securityEmail,
      privacyEmail: updates.privacyEmail,
      customSlug: slug,
      publishStatus: "draft",
    });
  },

  async publishTrustCenter(
    orgProfileId: string,
    publishedBy: string,
  ): Promise<TrustCenterPublication> {
    const config = await storage.getTrustCenterConfig(orgProfileId);
    if (!config) {
      throw new Error("Trust center config not found. Please configure settings first.");
    }

    const orgProfile = await storage.getOrgProfile(orgProfileId);
    const certifications = await storage.getTrustCenterCertifications(orgProfileId);
    const documents = await storage.getTrustCenterDocuments(orgProfileId);
    const faqs = await storage.getTrustCenterFaqs(orgProfileId);

    const content: TrustCenterPublicationContent = {
      organization: {
        name: config.displayName || orgProfile?.name || "Organization",
        description: config.description || "",
        securityEmail: config.securityEmail || undefined,
      },
      certifications: certifications.map((cert) => ({
        id: cert.id,
        name: cert.name,
        issuer: cert.issuer || "",
        status: cert.status || "active",
        expiresAt: cert.expiresAt?.toISOString(),
      })),
      documents: documents.map((doc) => ({
        id: doc.id,
        title: doc.title,
        category: doc.category || "policy",
        description: doc.description || "",
        fileUrl: doc.fileUrl || undefined,
        updatedAt: doc.updatedAt?.toISOString() || new Date().toISOString(),
      })),
      faqs: faqs.map((faq) => ({
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
      })),
    };

    const currentVersion = await storage.getLatestPublicationVersion(orgProfileId);

    const publication = await storage.createTrustCenterPublication({
      orgProfileId,
      version: currentVersion + 1,
      content,
      publishedBy,
      isActive: true,
    });

    await storage.updateTrustCenterConfig(orgProfileId, {
      publishStatus: "published",
      lastPublishedAt: new Date(),
      lastPublishedBy: publishedBy,
    });

    return publication;
  },

  async getPublicTrustCenter(slug: string): Promise<{
    config: TrustCenterConfig;
    publication: TrustCenterPublication | null;
    usingSampleData: boolean;
  } | null> {
    const config = await storage.getTrustCenterConfigBySlug(slug);
    if (!config) {
      return null;
    }

    const publication = await storage.getActivePublication(config.orgProfileId);
    const usingSampleData = !publication;

    return {
      config,
      publication: publication ?? null,
      usingSampleData,
    };
  },

  async getPublications(orgProfileId: string): Promise<TrustCenterPublication[]> {
    return storage.getTrustCenterPublications(orgProfileId);
  },

  async generateSlugForOrg(orgProfileId: string): Promise<string> {
    const orgProfile = await storage.getOrgProfile(orgProfileId);
    const companyName = orgProfile?.name || "organization";
    return generateUniqueSlug(companyName);
  },
};
