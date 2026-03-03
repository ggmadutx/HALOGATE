import { db } from "../db";
import { eq, desc, and, gt, isNull, sql } from "drizzle-orm";
import { demoAccessLinks, orgProfiles } from "@shared/schema";
import type { DemoAccessLink } from "@shared/schema";
import { nanoid } from "nanoid";
import { SCENARIO_TEMPLATES, type DemoScenario } from "./demoEnvironmentService";

interface CreateDemoLinkInput {
  label: string;
  prospectName: string;
  prospectEmail?: string;
  createdByUserId: string;
  orgProfileId?: string;
  expirationDays?: number;
  scenario?: string;
}

export async function createDemoLink(input: CreateDemoLinkInput) {
  const token = nanoid(32);
  const expirationDays = input.expirationDays || 7;
  const expiresAt = new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000);

  const [demoOrg] = await db
    .insert(orgProfiles)
    .values({
      name: `Demo - ${input.label}`,
      industry: "technology",
      size: "startup",
    } as any)
    .returning();

  const [link] = await db
    .insert(demoAccessLinks)
    .values({
      token,
      label: input.label,
      prospectName: input.prospectName,
      prospectEmail: input.prospectEmail || null,
      createdByUserId: input.createdByUserId,
      orgProfileId: input.orgProfileId || null,
      demoOrgProfileId: demoOrg.id,
      scenario: input.scenario || null,
      expiresAt,
      isActive: true,
      accessCount: 0,
    } as any)
    .returning();

  return {
    ...link,
    url: `/demo/${token}`,
  };
}

export async function validateDemoToken(token: string): Promise<DemoAccessLink | null> {
  const [link] = await db
    .select()
    .from(demoAccessLinks)
    .where(
      and(
        eq(demoAccessLinks.token, token),
        eq(demoAccessLinks.isActive, true),
        isNull(demoAccessLinks.revokedAt),
        gt(demoAccessLinks.expiresAt, new Date())
      )
    )
    .limit(1);

  if (!link) return null;

  const [updated] = await db
    .update(demoAccessLinks)
    .set({
      accessCount: sql`${demoAccessLinks.accessCount} + 1`,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(demoAccessLinks.id, link.id))
    .returning();

  return updated;
}

export async function listDemoLinks(createdByUserId?: string) {
  const conditions = createdByUserId
    ? [eq(demoAccessLinks.createdByUserId, createdByUserId)]
    : [];

  const links = await db
    .select()
    .from(demoAccessLinks)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(demoAccessLinks.createdAt));

  const now = new Date();
  return links.map((link) => ({
    ...link,
    isValid:
      link.isActive === true &&
      link.revokedAt === null &&
      link.expiresAt > now,
  }));
}

export async function revokeDemoLink(linkId: string) {
  const [updated] = await db
    .update(demoAccessLinks)
    .set({
      isActive: false,
      revokedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(demoAccessLinks.id, linkId))
    .returning();

  if (!updated) {
    throw new Error("Demo link not found");
  }

  return updated;
}

export async function getDemoLinkStats(linkId: string) {
  const [link] = await db
    .select()
    .from(demoAccessLinks)
    .where(eq(demoAccessLinks.id, linkId))
    .limit(1);

  if (!link) {
    throw new Error("Demo link not found");
  }

  const now = new Date();
  return {
    id: link.id,
    label: link.label,
    prospectName: link.prospectName,
    prospectEmail: link.prospectEmail,
    accessCount: link.accessCount || 0,
    lastAccessedAt: link.lastAccessedAt,
    createdAt: link.createdAt,
    expiresAt: link.expiresAt,
    isActive: link.isActive,
    revokedAt: link.revokedAt,
    isValid:
      link.isActive === true &&
      link.revokedAt === null &&
      link.expiresAt > now,
  };
}

export function getDemoScenarioMetadata(scenario: string | null | undefined) {
  if (!scenario || !(scenario in SCENARIO_TEMPLATES)) return null;
  const template = SCENARIO_TEMPLATES[scenario as DemoScenario];
  return {
    scenario,
    name: template.name,
    description: template.description,
    orgName: template.orgName,
    sampleData: template.sampleData,
  };
}
