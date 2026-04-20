/**
 * DORA Register of Information service — slice 1.
 *
 * Provides CRUD for the RoI header (registersOfInformation) and the
 * RT.01.01 entity rows (roiEntities). Optionally enriches an entity from
 * GLEIF when only an LEI is provided.
 *
 * Tenant isolation: every read and write is filtered by orgProfileId.
 *
 * Future slices will add:
 *   - RT.02.* contractual arrangements
 *   - RT.03.* services
 *   - RT.05.* ICT third-party providers
 *   - xBRL-CSV export and validator
 *   - Submission state machine + GLEIF re-validation cron
 */

import { eq, and, desc } from "drizzle-orm";
import { db } from "../db";
import {
  registersOfInformation,
  roiEntities,
  roiContracts,
  type RegisterOfInformation,
  type RoiEntity,
  type RoiContract,
} from "@shared/schema/dora-roi";
import { lookupLEI, isValidLeiFormat } from "./gleifService";
import { logger } from "../logger";

export interface CreateRegisterInput {
  reportingReferenceDate: Date;
  reportingEntityLei?: string;
  notes?: string;
}

export interface AddEntityInput {
  registerId: string;
  lei: string;
  entityType: "reporting" | "parent" | "subsidiary" | "branch" | "other";
  // When omitted we attempt to fill these from GLEIF.
  entityName?: string;
  country?: string;
  corporateHierarchyCode?: string;
  valueOfTotalAssets?: string;
}

export interface AddContractInput {
  registerId: string;
  contractReferenceNumber: string;
  ictProviderLei: string;
  // Optional — auto-filled from GLEIF if missing.
  ictProviderName?: string;
  contractType: "service" | "framework" | "subcontract" | "other";
  functionDescription?: string;
  isCriticalOrImportant?: boolean;
  effectiveDate: Date;
  terminationDate?: Date;
  noticePeriodDays?: number;
  governingLawCountry?: string;
  annualCost?: string;
  status?: "active" | "terminated" | "expired" | "draft";
}

export interface RegisterReadiness {
  registerId: string;
  totalEntities: number;
  reportingEntityPresent: boolean;
  entitiesMissingCountry: number;
  entitiesWithInactiveLei: number;
  totalContracts: number;
  contractsCritical: number;
  contractsMissingGoverningLaw: number;
  ready: boolean;
}

export async function createRegister(
  orgProfileId: string,
  input: CreateRegisterInput,
): Promise<RegisterOfInformation> {
  const [row] = await db
    .insert(registersOfInformation)
    .values({
      orgProfileId,
      reportingReferenceDate: input.reportingReferenceDate,
      reportingEntityLei: input.reportingEntityLei,
      notes: input.notes,
    })
    .returning();
  return row;
}

export async function listRegisters(
  orgProfileId: string,
): Promise<RegisterOfInformation[]> {
  return db
    .select()
    .from(registersOfInformation)
    .where(eq(registersOfInformation.orgProfileId, orgProfileId))
    .orderBy(desc(registersOfInformation.reportingReferenceDate));
}

export async function getRegister(
  orgProfileId: string,
  registerId: string,
): Promise<RegisterOfInformation | null> {
  const [row] = await db
    .select()
    .from(registersOfInformation)
    .where(
      and(
        eq(registersOfInformation.id, registerId),
        eq(registersOfInformation.orgProfileId, orgProfileId),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function listEntities(
  orgProfileId: string,
  registerId: string,
): Promise<RoiEntity[]> {
  return db
    .select()
    .from(roiEntities)
    .where(
      and(
        eq(roiEntities.orgProfileId, orgProfileId),
        eq(roiEntities.registerId, registerId),
      ),
    );
}

export async function addEntityToRegister(
  orgProfileId: string,
  input: AddEntityInput,
): Promise<RoiEntity> {
  // Tenant guard — ensure the register actually belongs to this tenant
  // before we accept entity rows pointing at it.
  const reg = await getRegister(orgProfileId, input.registerId);
  if (!reg) throw new Error(`Register ${input.registerId} not found for org`);

  const lei = input.lei.trim().toUpperCase();
  if (!isValidLeiFormat(lei)) {
    throw new Error(`LEI '${input.lei}' fails ISO 17442 format check.`);
  }

  let entityName = input.entityName;
  let country = input.country;
  let registrationStatus: string | null = null;

  // Auto-enrich missing fields from GLEIF when possible.
  if (!entityName || !country) {
    const enriched = await lookupLEI(lei);
    if (enriched) {
      if (!entityName) entityName = enriched.legalName;
      if (!country && enriched.country) country = enriched.country;
      registrationStatus = enriched.registrationStatus;
    }
  }

  if (!entityName) {
    throw new Error(
      `Entity name required: GLEIF lookup did not resolve LEI ${lei} and no manual name was supplied.`,
    );
  }

  try {
    const [row] = await db
      .insert(roiEntities)
      .values({
        orgProfileId,
        registerId: input.registerId,
        lei,
        entityName,
        country,
        entityType: input.entityType,
        corporateHierarchyCode: input.corporateHierarchyCode,
        valueOfTotalAssets: input.valueOfTotalAssets,
        leiRegistrationStatus: registrationStatus,
      })
      .returning();
    return row;
  } catch (err) {
    // Translate Postgres unique-violation into a friendlier error.
    const msg = (err as Error).message ?? "";
    if (msg.includes("roi_entity_register_lei_unique")) {
      throw new Error(
        `LEI ${lei} is already in this register.`,
      );
    }
    throw err;
  }
}

export async function listContracts(
  orgProfileId: string,
  registerId: string,
): Promise<RoiContract[]> {
  return db
    .select()
    .from(roiContracts)
    .where(
      and(
        eq(roiContracts.orgProfileId, orgProfileId),
        eq(roiContracts.registerId, registerId),
      ),
    );
}

export async function addContractToRegister(
  orgProfileId: string,
  input: AddContractInput,
): Promise<RoiContract> {
  // Tenant guard — ensure register actually belongs to this tenant.
  const reg = await getRegister(orgProfileId, input.registerId);
  if (!reg) throw new Error(`Register ${input.registerId} not found for org`);

  const lei = input.ictProviderLei.trim().toUpperCase();
  if (!isValidLeiFormat(lei)) {
    throw new Error(
      `LEI '${input.ictProviderLei}' fails ISO 17442 format check.`,
    );
  }

  let providerName = input.ictProviderName;
  if (!providerName) {
    const enriched = await lookupLEI(lei);
    if (enriched) providerName = enriched.legalName;
  }
  if (!providerName) {
    throw new Error(
      `ICT provider name required: GLEIF lookup did not resolve LEI ${lei} and no manual name was supplied.`,
    );
  }

  // Termination must be after effective date when provided.
  if (
    input.terminationDate &&
    input.terminationDate.getTime() <= input.effectiveDate.getTime()
  ) {
    throw new Error("terminationDate must be after effectiveDate.");
  }

  try {
    const [row] = await db
      .insert(roiContracts)
      .values({
        orgProfileId,
        registerId: input.registerId,
        contractReferenceNumber: input.contractReferenceNumber,
        ictProviderLei: lei,
        ictProviderName: providerName,
        contractType: input.contractType,
        functionDescription: input.functionDescription,
        isCriticalOrImportant: input.isCriticalOrImportant ?? false,
        effectiveDate: input.effectiveDate,
        terminationDate: input.terminationDate,
        noticePeriodDays: input.noticePeriodDays,
        governingLawCountry: input.governingLawCountry,
        annualCost: input.annualCost,
        status: input.status ?? "active",
      })
      .returning();
    return row;
  } catch (err) {
    const msg = (err as Error).message ?? "";
    if (msg.includes("roi_contract_register_ref_unique")) {
      throw new Error(
        `Contract reference number "${input.contractReferenceNumber}" is already used in this register.`,
      );
    }
    throw err;
  }
}

/**
 * Compute a quick readiness summary for a register. Used by the UI to
 * gate the "submit" action and surface to-do items.
 */
export async function getRegisterReadiness(
  orgProfileId: string,
  registerId: string,
): Promise<RegisterReadiness> {
  const reg = await getRegister(orgProfileId, registerId);
  if (!reg) throw new Error(`Register ${registerId} not found for org`);

  const entities = await listEntities(orgProfileId, registerId);
  const contracts = await listContracts(orgProfileId, registerId);

  const reportingEntities = entities.filter((e) => e.entityType === "reporting");
  const reportingEntityPresent =
    reportingEntities.length > 0 &&
    (!reg.reportingEntityLei ||
      reportingEntities.some((e) => e.lei === reg.reportingEntityLei));

  const entitiesMissingCountry = entities.filter((e) => !e.country).length;
  const entitiesWithInactiveLei = entities.filter(
    (e) =>
      e.leiRegistrationStatus &&
      e.leiRegistrationStatus.toUpperCase() !== "ISSUED" &&
      e.leiRegistrationStatus.toUpperCase() !== "ACTIVE",
  ).length;

  const contractsCritical = contracts.filter(
    (c) => c.isCriticalOrImportant,
  ).length;
  const contractsMissingGoverningLaw = contracts.filter(
    (c) => !c.governingLawCountry,
  ).length;

  const ready =
    entities.length > 0 &&
    reportingEntityPresent &&
    entitiesMissingCountry === 0 &&
    entitiesWithInactiveLei === 0 &&
    contracts.length > 0 &&
    contractsMissingGoverningLaw === 0;

  logger.debug(
    `[doraRoiService] readiness register=${registerId} entities=${entities.length} contracts=${contracts.length} ready=${ready}`,
  );

  return {
    registerId,
    totalEntities: entities.length,
    reportingEntityPresent,
    entitiesMissingCountry,
    entitiesWithInactiveLei,
    totalContracts: contracts.length,
    contractsCritical,
    contractsMissingGoverningLaw,
    ready,
  };
}
