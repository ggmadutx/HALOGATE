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

import { eq, and, desc, sql } from "drizzle-orm";
import archiver from "archiver";
import { PassThrough } from "node:stream";
import { db } from "../db";
import {
  registersOfInformation,
  roiEntities,
  roiContracts,
  roiIctProviders,
  roiServices,
  roiPendingCorrections,
  type RegisterOfInformation,
  type RoiEntity,
  type RoiContract,
  type RoiIctProvider,
  type RoiService,
  type RoiPendingCorrection,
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
  assertDraft(reg);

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
  assertDraft(reg);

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

// ----------------------------------------------------------------------
// Slice 3 — RT.05.01 ICT providers
// ----------------------------------------------------------------------

export interface AddProviderInput {
  registerId: string;
  lei: string;
  providerName?: string;
  country?: string;
  providerType: "intra_group" | "external" | "subcontractor";
  ictServiceTypeCode?: string;
  isSubstitutable?: boolean;
  parentLei?: string;
}

export async function listProviders(
  orgProfileId: string,
  registerId: string,
): Promise<RoiIctProvider[]> {
  return db
    .select()
    .from(roiIctProviders)
    .where(
      and(
        eq(roiIctProviders.orgProfileId, orgProfileId),
        eq(roiIctProviders.registerId, registerId),
      ),
    );
}

export async function addProviderToRegister(
  orgProfileId: string,
  input: AddProviderInput,
): Promise<RoiIctProvider> {
  const reg = await getRegister(orgProfileId, input.registerId);
  if (!reg) throw new Error(`Register ${input.registerId} not found for org`);
  assertDraft(reg);

  const lei = input.lei.trim().toUpperCase();
  if (!isValidLeiFormat(lei)) {
    throw new Error(`LEI '${input.lei}' fails ISO 17442 format check.`);
  }

  let providerName = input.providerName;
  let country = input.country;
  let registrationStatus: string | null = null;
  if (!providerName || !country) {
    const enriched = await lookupLEI(lei);
    if (enriched) {
      if (!providerName) providerName = enriched.legalName;
      if (!country && enriched.country) country = enriched.country;
      registrationStatus = enriched.registrationStatus;
    }
  }
  if (!providerName) {
    throw new Error(
      `Provider name required: GLEIF lookup did not resolve LEI ${lei} and no manual name was supplied.`,
    );
  }

  try {
    const [row] = await db
      .insert(roiIctProviders)
      .values({
        orgProfileId,
        registerId: input.registerId,
        lei,
        providerName,
        country,
        providerType: input.providerType,
        ictServiceTypeCode: input.ictServiceTypeCode,
        isSubstitutable: input.isSubstitutable ?? true,
        parentLei: input.parentLei,
        leiRegistrationStatus: registrationStatus,
      })
      .returning();
    return row;
  } catch (err) {
    const msg = (err as Error).message ?? "";
    if (msg.includes("roi_provider_register_lei_unique")) {
      throw new Error(`Provider LEI ${lei} is already in this register.`);
    }
    throw err;
  }
}

// ----------------------------------------------------------------------
// Slice 3 — RT.03.01 services
// ----------------------------------------------------------------------

export interface AddServiceInput {
  contractId: string;
  functionReference: string;
  functionName: string;
  serviceTypeCode?: string;
  criticality?: "critical" | "important" | "non_critical";
  recoverabilityTier?: "tier_1" | "tier_2" | "tier_3";
  maxTolerableDowntimeHours?: number;
  description?: string;
}

async function getContract(
  orgProfileId: string,
  contractId: string,
): Promise<RoiContract | null> {
  const [row] = await db
    .select()
    .from(roiContracts)
    .where(
      and(
        eq(roiContracts.id, contractId),
        eq(roiContracts.orgProfileId, orgProfileId),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function listServicesForContract(
  orgProfileId: string,
  contractId: string,
): Promise<RoiService[]> {
  return db
    .select()
    .from(roiServices)
    .where(
      and(
        eq(roiServices.orgProfileId, orgProfileId),
        eq(roiServices.contractId, contractId),
      ),
    );
}

export async function addServiceToContract(
  orgProfileId: string,
  input: AddServiceInput,
): Promise<RoiService> {
  // Tenant guard via the contract.
  const contract = await getContract(orgProfileId, input.contractId);
  if (!contract) {
    throw new Error(`Contract ${input.contractId} not found for org`);
  }
  // Block service edits if the parent register is no longer a draft.
  const parentReg = await getRegister(orgProfileId, contract.registerId);
  if (parentReg) assertDraft(parentReg);

  try {
    const [row] = await db
      .insert(roiServices)
      .values({
        orgProfileId,
        contractId: input.contractId,
        functionReference: input.functionReference,
        functionName: input.functionName,
        serviceTypeCode: input.serviceTypeCode,
        criticality: input.criticality ?? "non_critical",
        recoverabilityTier: input.recoverabilityTier,
        maxTolerableDowntimeHours: input.maxTolerableDowntimeHours,
        description: input.description,
      })
      .returning();
    return row;
  } catch (err) {
    const msg = (err as Error).message ?? "";
    if (msg.includes("roi_service_contract_ref_unique")) {
      throw new Error(
        `Function reference "${input.functionReference}" already exists on this contract.`,
      );
    }
    throw err;
  }
}

// ----------------------------------------------------------------------
// Slice 3 — Validator + submission state machine + corrections
// ----------------------------------------------------------------------

export interface ValidationFinding {
  code: string;
  severity: "error" | "warning" | "info";
  template: string | null;
  rowId: string | null;
  message: string;
  suggestedAction?: string;
}

export interface ValidationReport {
  registerId: string;
  errors: number;
  warnings: number;
  findings: ValidationFinding[];
}

/**
 * Validate the register against ESA RTS rules covered by slices 1–3.
 * Returns a structured report; persists each finding as a row in
 * roi_pending_corrections so the UI / Griot can drive remediation.
 */
export async function validateRegister(
  orgProfileId: string,
  registerId: string,
): Promise<ValidationReport> {
  const reg = await getRegister(orgProfileId, registerId);
  if (!reg) throw new Error(`Register ${registerId} not found for org`);

  const [entities, contracts, providers] = await Promise.all([
    listEntities(orgProfileId, registerId),
    listContracts(orgProfileId, registerId),
    listProviders(orgProfileId, registerId),
  ]);

  // Pull all services for all contracts in this register in one shot.
  const contractIds = new Set(contracts.map((c) => c.id));
  const allServices: RoiService[] = contractIds.size
    ? await db
        .select()
        .from(roiServices)
        .where(eq(roiServices.orgProfileId, orgProfileId))
    : [];
  const servicesByContract = new Map<string, RoiService[]>();
  for (const s of allServices) {
    if (!contractIds.has(s.contractId)) continue;
    const arr = servicesByContract.get(s.contractId) ?? [];
    arr.push(s);
    servicesByContract.set(s.contractId, arr);
  }

  const findings: ValidationFinding[] = [];

  // --- RT.01.01 entity rules ---
  if (entities.length === 0) {
    findings.push({
      code: "RT0101_NO_ENTITIES",
      severity: "error",
      template: "RT.01.01",
      rowId: null,
      message: "Register must contain at least one entity.",
      suggestedAction: "Add the reporting entity row before submission.",
    });
  }
  const reporters = entities.filter((e) => e.entityType === "reporting");
  if (reporters.length === 0 && entities.length > 0) {
    findings.push({
      code: "RT0101_NO_REPORTING_ENTITY",
      severity: "error",
      template: "RT.01.01",
      rowId: null,
      message: 'No entity flagged as "reporting".',
      suggestedAction: 'Mark exactly one entity row with entityType="reporting".',
    });
  }
  if (reporters.length > 1) {
    findings.push({
      code: "RT0101_MULTIPLE_REPORTING_ENTITIES",
      severity: "error",
      template: "RT.01.01",
      rowId: null,
      message: `${reporters.length} entities are marked as reporting; expected exactly one.`,
    });
  }
  if (reg.reportingEntityLei && reporters.length > 0) {
    if (!reporters.some((e) => e.lei === reg.reportingEntityLei)) {
      findings.push({
        code: "RT0101_REPORTING_LEI_MISMATCH",
        severity: "error",
        template: "RT.01.01",
        rowId: null,
        message:
          "Register's reporting_entity_lei does not match any reporting entity row.",
      });
    }
  }
  for (const e of entities) {
    if (!e.country) {
      findings.push({
        code: "RT0101_MISSING_COUNTRY",
        severity: "error",
        template: "RT.01.01",
        rowId: e.id,
        message: `Entity ${e.entityName} (LEI ${e.lei}) is missing country.`,
        suggestedAction: "Add ISO 3166-1 alpha-2 country code.",
      });
    }
    if (
      e.leiRegistrationStatus &&
      !["ACTIVE", "ISSUED"].includes(e.leiRegistrationStatus.toUpperCase())
    ) {
      findings.push({
        code: "RT0101_INACTIVE_LEI",
        severity: "warning",
        template: "RT.01.01",
        rowId: e.id,
        message: `Entity ${e.entityName} has non-active LEI status: ${e.leiRegistrationStatus}.`,
        suggestedAction: "Renew the LEI registration with the LOU.",
      });
    }
  }

  // --- RT.02.01 contract rules ---
  if (contracts.length === 0) {
    findings.push({
      code: "RT0201_NO_CONTRACTS",
      severity: "error",
      template: "RT.02.01",
      rowId: null,
      message: "Register must contain at least one contractual arrangement.",
    });
  }
  const providerLeis = new Set(providers.map((p) => p.lei));
  for (const c of contracts) {
    if (!c.governingLawCountry) {
      findings.push({
        code: "RT0201_MISSING_GOVERNING_LAW",
        severity: "error",
        template: "RT.02.01",
        rowId: c.id,
        message: `Contract ${c.contractReferenceNumber} is missing governing-law country.`,
      });
    }
    if (
      c.terminationDate &&
      c.terminationDate.getTime() <= c.effectiveDate.getTime()
    ) {
      findings.push({
        code: "RT0201_TERMINATION_BEFORE_EFFECTIVE",
        severity: "error",
        template: "RT.02.01",
        rowId: c.id,
        message: `Contract ${c.contractReferenceNumber}: termination_date must be after effective_date.`,
      });
    }
    if (c.isCriticalOrImportant && (c.noticePeriodDays ?? 0) < 30) {
      findings.push({
        code: "RT0201_CIF_NOTICE_TOO_SHORT",
        severity: "warning",
        template: "RT.02.01",
        rowId: c.id,
        message: `Critical-or-important contract ${c.contractReferenceNumber} has notice period < 30 days.`,
        suggestedAction:
          "DORA Art. 28(7) requires reasonable notice for CIFs; 30+ days is the supervisory expectation.",
      });
    }
    if (!providerLeis.has(c.ictProviderLei)) {
      findings.push({
        code: "RT0201_PROVIDER_NOT_IN_REGISTER",
        severity: "error",
        template: "RT.02.01",
        rowId: c.id,
        message: `Contract ${c.contractReferenceNumber} references provider LEI ${c.ictProviderLei} which is not in RT.05.01 of this register.`,
        suggestedAction: "Add the ICT provider via /api/dora/registers/:id/providers.",
      });
    }
    const services = servicesByContract.get(c.id) ?? [];
    if (services.length === 0) {
      findings.push({
        code: "RT0201_NO_SERVICES",
        severity: "error",
        template: "RT.03.01",
        rowId: c.id,
        message: `Contract ${c.contractReferenceNumber} has no services declared.`,
      });
    }
    if (
      c.isCriticalOrImportant &&
      services.length > 0 &&
      !services.some((s) => s.criticality === "critical" || s.criticality === "important")
    ) {
      findings.push({
        code: "RT0201_CIF_SERVICE_MISMATCH",
        severity: "warning",
        template: "RT.03.01",
        rowId: c.id,
        message: `Contract ${c.contractReferenceNumber} is marked CIF but no underlying service is critical/important.`,
      });
    }
  }

  // --- RT.05.01 provider rules ---
  for (const p of providers) {
    if (!p.country) {
      findings.push({
        code: "RT0501_MISSING_COUNTRY",
        severity: "error",
        template: "RT.05.01",
        rowId: p.id,
        message: `Provider ${p.providerName} (LEI ${p.lei}) is missing country.`,
      });
    }
    if (!p.isSubstitutable) {
      // Per DORA Art. 28(2): non-substitutable providers need concentration risk assessment.
      findings.push({
        code: "RT0501_CONCENTRATION_RISK",
        severity: "info",
        template: "RT.05.01",
        rowId: p.id,
        message: `Provider ${p.providerName} is flagged non-substitutable — concentration risk assessment recommended.`,
        suggestedAction: "Document a concentration-risk assessment and exit strategy.",
      });
    }
  }

  // Persist findings: clear prior validator findings, then bulk insert.
  await db
    .delete(roiPendingCorrections)
    .where(
      and(
        eq(roiPendingCorrections.orgProfileId, orgProfileId),
        eq(roiPendingCorrections.registerId, registerId),
        eq(roiPendingCorrections.source, "validator"),
        eq(roiPendingCorrections.status, "open"),
      ),
    );
  if (findings.length > 0) {
    await db.insert(roiPendingCorrections).values(
      findings.map((f) => ({
        orgProfileId,
        registerId,
        source: "validator" as const,
        template: f.template,
        rowId: f.rowId,
        severity: f.severity,
        code: f.code,
        message: f.message,
        suggestedAction: f.suggestedAction,
        status: "open" as const,
      })),
    );
  }

  const errors = findings.filter((f) => f.severity === "error").length;
  const warnings = findings.filter((f) => f.severity === "warning").length;

  logger.info(
    `[doraRoiService] validate register=${registerId} errors=${errors} warnings=${warnings}`,
  );

  return { registerId, errors, warnings, findings };
}

/**
 * State machine: draft → submitted. Refuses to advance if validation
 * has any errors. Does not interact with an external supervisory portal
 * — that wiring lands in a follow-up slice.
 */
export async function submitRegister(
  orgProfileId: string,
  registerId: string,
): Promise<{ register: RegisterOfInformation; report: ValidationReport }> {
  // Atomic gate: lock the register row, validate, then conditionally
  // flip status only if it is still "draft". This closes the TOCTOU
  // window between validation and the state transition and prevents
  // two concurrent submits from both succeeding.
  return db.transaction(async (tx) => {
    const lockedRows = await tx.execute(
      sql`SELECT id, submission_status FROM registers_of_information
          WHERE id = ${registerId} AND org_profile_id = ${orgProfileId}
          FOR UPDATE`,
    );
    const locked = (lockedRows as any).rows?.[0];
    if (!locked) {
      throw new Error(`Register ${registerId} not found for org`);
    }
    if (locked.submission_status !== "draft") {
      throw new Error(
        `Register is already ${locked.submission_status}; create a new register to amend.`,
      );
    }

    // Validation runs in the same transaction so the data set we score
    // is the same one we're about to freeze.
    const report = await validateRegister(orgProfileId, registerId);
    if (report.errors > 0) {
      throw new Error(
        `Cannot submit: ${report.errors} validator error(s) outstanding. See pending corrections.`,
      );
    }

    const [updated] = await tx
      .update(registersOfInformation)
      .set({ submissionStatus: "submitted", updatedAt: new Date() })
      .where(
        and(
          eq(registersOfInformation.id, registerId),
          eq(registersOfInformation.orgProfileId, orgProfileId),
          eq(registersOfInformation.submissionStatus, "draft"),
        ),
      )
      .returning();
    if (!updated) {
      // A concurrent writer beat us between the lock release and the
      // update; surface a retry signal rather than reporting success.
      throw new Error("Register status changed concurrently — retry.");
    }
    return { register: updated, report };
  });
}

export async function listPendingCorrections(
  orgProfileId: string,
  registerId: string,
  status?: "open" | "resolved" | "suppressed",
): Promise<RoiPendingCorrection[]> {
  const conds = [
    eq(roiPendingCorrections.orgProfileId, orgProfileId),
    eq(roiPendingCorrections.registerId, registerId),
  ];
  if (status) conds.push(eq(roiPendingCorrections.status, status));
  return db
    .select()
    .from(roiPendingCorrections)
    .where(and(...conds))
    .orderBy(desc(roiPendingCorrections.createdAt));
}

export async function resolvePendingCorrection(
  orgProfileId: string,
  correctionId: string,
  resolvedBy: string,
  status: "resolved" | "suppressed" = "resolved",
): Promise<RoiPendingCorrection> {
  const [row] = await db
    .update(roiPendingCorrections)
    .set({ status, resolvedAt: new Date(), resolvedBy })
    .where(
      and(
        eq(roiPendingCorrections.id, correctionId),
        eq(roiPendingCorrections.orgProfileId, orgProfileId),
      ),
    )
    .returning();
  if (!row) throw new Error(`Correction ${correctionId} not found for org`);
  return row;
}

// ----------------------------------------------------------------------
// Slice 3 — xBRL-CSV export (ESA RTS-on-RoI lite form)
// ----------------------------------------------------------------------

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (v instanceof Date) s = v.toISOString();
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    s = `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function rowsToCsv(headers: string[], rows: any[][]): string {
  const lines = [headers.map(csvEscape).join(",")];
  for (const r of rows) lines.push(r.map(csvEscape).join(","));
  return lines.join("\n");
}

/**
 * Build the ESA RoI export bundle as a streamable zip. Templates are
 * emitted as CSV (xBRL-CSV) — matching ESA's "lite" submission form
 * that downstream tooling can convert to xBRL-XML for the supervisor.
 */
export async function exportRegisterToZip(
  orgProfileId: string,
  registerId: string,
): Promise<{ filename: string; stream: NodeJS.ReadableStream }> {
  const reg = await getRegister(orgProfileId, registerId);
  if (!reg) throw new Error(`Register ${registerId} not found for org`);

  const [entities, contracts, providers] = await Promise.all([
    listEntities(orgProfileId, registerId),
    listContracts(orgProfileId, registerId),
    listProviders(orgProfileId, registerId),
  ]);
  const allServices = await db
    .select()
    .from(roiServices)
    .where(eq(roiServices.orgProfileId, orgProfileId));
  const contractIds = new Set(contracts.map((c) => c.id));
  const services = allServices.filter((s) => contractIds.has(s.contractId));

  const archive = archiver("zip", { zlib: { level: 9 } });
  const out = new PassThrough();
  archive.pipe(out);
  archive.on("warning", (e) => {
    if ((e as any).code === "ENOENT") {
      logger.warn(`[doraRoi/export] zip warning: ${e.message}`);
    } else {
      logger.error(`[doraRoi/export] zip warning fatal: ${e.message}`);
      out.destroy(e);
    }
  });
  archive.on("error", (e) => {
    logger.error(`[doraRoi/export] zip error: ${e.message}`);
    out.destroy(e);
  });
  // If the consumer disconnects, abort the archive to release fds.
  out.on("close", () => {
    try {
      archive.abort();
    } catch {
      /* already finalized — no-op */
    }
  });

  const refDate = reg.reportingReferenceDate.toISOString().slice(0, 10);

  archive.append(
    rowsToCsv(
      [
        "lei",
        "entity_name",
        "country",
        "entity_type",
        "corporate_hierarchy_code",
        "value_of_total_assets",
        "lei_registration_status",
      ],
      entities.map((e) => [
        e.lei,
        e.entityName,
        e.country,
        e.entityType,
        e.corporateHierarchyCode,
        e.valueOfTotalAssets,
        e.leiRegistrationStatus,
      ]),
    ),
    { name: "RT.01.01_entities.csv" },
  );

  archive.append(
    rowsToCsv(
      [
        "contract_reference_number",
        "ict_provider_lei",
        "ict_provider_name",
        "contract_type",
        "function_description",
        "is_critical_or_important",
        "effective_date",
        "termination_date",
        "notice_period_days",
        "governing_law_country",
        "annual_cost",
        "status",
      ],
      contracts.map((c) => [
        c.contractReferenceNumber,
        c.ictProviderLei,
        c.ictProviderName,
        c.contractType,
        c.functionDescription,
        c.isCriticalOrImportant,
        c.effectiveDate,
        c.terminationDate,
        c.noticePeriodDays,
        c.governingLawCountry,
        c.annualCost,
        c.status,
      ]),
    ),
    { name: "RT.02.01_contracts.csv" },
  );

  // Map services back to their contract reference number for portability.
  const refByContractId = new Map(contracts.map((c) => [c.id, c.contractReferenceNumber]));
  archive.append(
    rowsToCsv(
      [
        "contract_reference_number",
        "function_reference",
        "function_name",
        "service_type_code",
        "criticality",
        "recoverability_tier",
        "max_tolerable_downtime_hours",
        "description",
      ],
      services.map((s) => [
        refByContractId.get(s.contractId),
        s.functionReference,
        s.functionName,
        s.serviceTypeCode,
        s.criticality,
        s.recoverabilityTier,
        s.maxTolerableDowntimeHours,
        s.description,
      ]),
    ),
    { name: "RT.03.01_services.csv" },
  );

  archive.append(
    rowsToCsv(
      [
        "lei",
        "provider_name",
        "country",
        "provider_type",
        "ict_service_type_code",
        "is_substitutable",
        "parent_lei",
        "lei_registration_status",
      ],
      providers.map((p) => [
        p.lei,
        p.providerName,
        p.country,
        p.providerType,
        p.ictServiceTypeCode,
        p.isSubstitutable,
        p.parentLei,
        p.leiRegistrationStatus,
      ]),
    ),
    { name: "RT.05.01_providers.csv" },
  );

  const manifest = {
    generatedAt: new Date().toISOString(),
    registerId: reg.id,
    reportingReferenceDate: refDate,
    reportingEntityLei: reg.reportingEntityLei,
    submissionStatus: reg.submissionStatus,
    counts: {
      entities: entities.length,
      contracts: contracts.length,
      services: services.length,
      providers: providers.length,
    },
    templates: ["RT.01.01", "RT.02.01", "RT.03.01", "RT.05.01"],
    format: "xbrl-csv",
    rtsVersion: "DORA Art. 28 ITS-on-RoI (slice 3)",
  };
  archive.append(JSON.stringify(manifest, null, 2), { name: "manifest.json" });

  archive.finalize().catch((e) => {
    logger.error(`[doraRoi/export] finalize failed: ${e.message}`);
    out.destroy(e);
  });

  return { filename: `dora-roi-${refDate}-${reg.id}.zip`, stream: out };
}
