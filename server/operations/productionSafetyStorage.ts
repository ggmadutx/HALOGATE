/**
 * Production Safety Database Storage
 * Persists kill switch states, known issues, and fire drill results
 */

import { db } from "../db";
import {
  serviceKillSwitches,
  knownIssues,
  readOnlyModeState,
  fireDrillResults,
} from "@shared/schema";
import { eq, isNull } from "drizzle-orm";

// ==================== SERVICE KILL SWITCHES ====================

export async function getServicesFromDB() {
  return db.select().from(serviceKillSwitches);
}

export async function updateServiceState(
  serviceId: string,
  enabled: boolean,
  disabledBy?: string,
  reason?: string,
) {
  if (enabled) {
    return db
      .update(serviceKillSwitches)
      .set({
        enabled: true,
        disabledAt: null,
        disabledBy: null,
        reason: null,
      })
      .where(eq(serviceKillSwitches.serviceId, serviceId))
      .returning();
  } else {
    return db
      .update(serviceKillSwitches)
      .set({
        enabled: false,
        disabledAt: new Date(),
        disabledBy: disabledBy || "system",
        reason: reason || "Manually disabled",
      })
      .where(eq(serviceKillSwitches.serviceId, serviceId))
      .returning();
  }
}

// ==================== KNOWN ISSUES ====================

export async function getActiveKnownIssuesFromDB() {
  return db.select().from(knownIssues).where(isNull(knownIssues.resolvedAt));
}

export async function getAllKnownIssuesFromDB() {
  return db.select().from(knownIssues);
}

export async function addKnownIssueToDB(
  title: string,
  description: string,
  severity: "low" | "medium" | "high" | "critical",
  affectedFeatures: string[],
  workaround?: string,
  createdBy?: string,
) {
  return db
    .insert(knownIssues)
    .values({
      title,
      description,
      severity,
      affectedFeatures,
      workaround,
      createdBy,
    })
    .returning();
}

export async function resolveKnownIssueInDB(issueId: number, resolvedBy?: string) {
  return db
    .update(knownIssues)
    .set({
      resolvedAt: new Date(),
      resolvedBy: resolvedBy || "system",
    })
    .where(eq(knownIssues.id, issueId))
    .returning();
}

// ==================== READ-ONLY MODE ====================

export async function getReadOnlyStateFromDB() {
  const [state] = await db.select().from(readOnlyModeState).limit(1);
  return (
    state || {
      id: 1,
      enabled: false,
      allowedPaths: ["/api/auth", "/api/health"],
    }
  );
}

export async function setReadOnlyModeInDB(enabled: boolean, enabledBy?: string, reason?: string) {
  const existing = await getReadOnlyStateFromDB();

  if (enabled) {
    return db
      .update(readOnlyModeState)
      .set({
        enabled: true,
        enabledAt: new Date(),
        enabledBy: enabledBy || "system",
        reason: reason || "System maintenance",
      })
      .where(eq(readOnlyModeState.id, existing.id))
      .returning();
  } else {
    return db
      .update(readOnlyModeState)
      .set({
        enabled: false,
        enabledAt: null,
        enabledBy: null,
        reason: null,
      })
      .where(eq(readOnlyModeState.id, existing.id))
      .returning();
  }
}

// ==================== FIRE DRILLS ====================

export async function getFireDrillHistoryFromDB() {
  return db.select().from(fireDrillResults).orderBy(fireDrillResults.conductedAt);
}

export async function recordFireDrillInDB(
  scenarioId: string,
  scenarioName: string,
  conductedBy: string,
  passed: boolean,
  notes?: string,
  participants?: string[],
  improvementsIdentified?: string[],
) {
  return db
    .insert(fireDrillResults)
    .values({
      scenarioId,
      scenarioName,
      conductedBy,
      passed,
      notes,
      participants: participants || [],
      improvementsIdentified: improvementsIdentified || [],
    })
    .returning();
}

export async function getFireDrillCountFromDB() {
  const results = await db.select().from(fireDrillResults);
  return results.length;
}
