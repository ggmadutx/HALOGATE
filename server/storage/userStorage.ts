import { db } from "../db";
import { and, count, desc, eq, ne } from "drizzle-orm";
import { logger } from "../logger";
import {
  userPreferences,
  userSessions,
  users,
  type InsertUserPreferences,
  type InsertUserSession,
  type UpsertUser,
  type User,
  type UserPreferences,
  type UserSession,
} from "@shared/schema";

import { getTenantContext } from "../lib/asyncTenantContext";

export async function getUser(id: string, orgProfileId?: string): Promise<User | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [user] = await db.select().from(users).where(and(eq(users.id, id), eq(users.orgProfileId, resolvedOrgId)));
  return user;
}

export async function getUserByEmail(email: string, orgProfileId?: string): Promise<User | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [user] = await db.select().from(users).where(and(eq(users.email, email), eq(users.orgProfileId, resolvedOrgId)));
  return user;
}

export async function upsertUser(userData: UpsertUser, orgProfileId?: string): Promise<User> {
  const resolvedOrgId = orgProfileId || userData.orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance in user upserts");
  
  const finalUserData = { ...userData, orgProfileId: resolvedOrgId };

  // First try to find existing user by email
  if (finalUserData.email) {
    const [existingUser] = await db.select().from(users).where(and(eq(users.email, finalUserData.email), eq(users.orgProfileId, resolvedOrgId)));
    if (existingUser) {
      // Update existing user by email
      const [updated] = await db
        .update(users)
        .set({
          firstName: finalUserData.firstName,
          lastName: finalUserData.lastName,
          profileImageUrl: finalUserData.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(and(eq(users.email, finalUserData.email), eq(users.orgProfileId, resolvedOrgId)))
        .returning();
      return updated;
    }
  }
  
  // Insert new user (with conflict on id for edge cases)
  const [user] = await db
    .insert(users)
    .values(finalUserData as any)
    .onConflictDoUpdate({
      target: users.id,
      set: {
        ...finalUserData,
        updatedAt: new Date(),
      },
    })
    .returning();
  return user;
}

export async function getAllUsers(orgProfileId?: string): Promise<User[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId || resolvedOrgId === 'platform') {
    return db.select().from(users)
      .orderBy(desc(users.createdAt));
  }
  return db.select().from(users)
    .where(eq(users.orgProfileId, resolvedOrgId))
    .orderBy(desc(users.createdAt));
}

export async function getUsersByOrgProfile(orgProfileId?: string): Promise<User[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId || resolvedOrgId === 'platform') {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }
  return db.select().from(users).where(eq(users.orgProfileId, resolvedOrgId)).orderBy(desc(users.createdAt));
}

export async function getUserPreferences(userId: string, orgProfileId?: string): Promise<UserPreferences | null> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [prefs] = await db.select({
    userId: userPreferences.userId,
    theme: userPreferences.theme,
    isFirstLogin: userPreferences.isFirstLogin,
    notificationsEnabled: userPreferences.notificationsEnabled,
    dashboardLayout: userPreferences.dashboardLayout,
    language: userPreferences.language,
    completedTours: userPreferences.completedTours,
    recentCommands: userPreferences.recentCommands,
    createdAt: userPreferences.createdAt,
    updatedAt: userPreferences.updatedAt,
  })
    .from(userPreferences)
    .innerJoin(users, eq(userPreferences.userId, users.id))
    .where(and(eq(userPreferences.userId, userId), eq(users.orgProfileId, resolvedOrgId)));
  return prefs || null;
}

export async function upsertUserPreferences(userId: string, orgProfileId?: string, prefs: Partial<InsertUserPreferences> = {}): Promise<UserPreferences> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  // Verify user ownership
  const [user] = await db.select().from(users).where(and(eq(users.id, userId), eq(users.orgProfileId, resolvedOrgId)));
  if (!user) throw new Error("Unauthorized access to user preferences");

  const existing = await getUserPreferences(userId, resolvedOrgId);
  
  let mergedPrefs = { ...prefs };
  
  if (existing) {
    if (prefs.completedTours !== undefined) {
      const existingTours = existing.completedTours || [];
      const incomingTours = prefs.completedTours || [];
      const mergedTours = [...new Set([...existingTours, ...incomingTours])];
      mergedPrefs.completedTours = mergedTours;
    }
    
    if (prefs.recentCommands !== undefined) {
      const existingCommands = existing.recentCommands || [];
      const incomingCommands = prefs.recentCommands || [];
      const commandMap = new Map<string, { id: string; query: string; timestamp: number }>();
      
      for (const cmd of existingCommands) {
        commandMap.set(cmd.query.toLowerCase(), cmd);
      }
      for (const cmd of incomingCommands) {
        const existingCmd = commandMap.get(cmd.query.toLowerCase());
        if (!existingCmd || cmd.timestamp > existingCmd.timestamp) {
          commandMap.set(cmd.query.toLowerCase(), cmd);
        }
      }
      
      const mergedCommands = Array.from(commandMap.values())
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 5);
      mergedPrefs.recentCommands = mergedCommands;
    }
  }
  
  const [result] = await db
    .insert(userPreferences)
    .values({ userId, ...mergedPrefs })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: { ...mergedPrefs, updatedAt: new Date() },
    })
    .returning();
  return result;
}

export async function updateUser(id: string, orgProfileId?: string, data: Partial<User> = {}): Promise<User | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [updated] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(users.id, id), eq(users.orgProfileId, resolvedOrgId)))
    .returning();
  return updated;
}

export async function getUserSessions(userId: string, orgProfileId?: string): Promise<UserSession[]> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  // Verify user belongs to org via JOIN for defense-in-depth
  return db.select({
    id: userSessions.id,
    userId: userSessions.userId,
    ipAddress: userSessions.ipAddress,
    userAgent: userSessions.userAgent,
    loginAt: userSessions.loginAt,
    lastActivityAt: userSessions.lastActivityAt,
    expiresAt: userSessions.expiresAt,
    isActive: userSessions.isActive,
    terminatedAt: userSessions.terminatedAt,
    terminationReason: userSessions.terminationReason,
    createdAt: userSessions.createdAt,
  })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(and(
      eq(userSessions.userId, userId),
      eq(users.orgProfileId, resolvedOrgId)
    ))
    .orderBy(desc(userSessions.loginAt));
}

export async function getUserSession(id: string, orgProfileId?: string): Promise<UserSession | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [session] = await db.select({
    id: userSessions.id,
    userId: userSessions.userId,
    ipAddress: userSessions.ipAddress,
    userAgent: userSessions.userAgent,
    loginAt: userSessions.loginAt,
    lastActivityAt: userSessions.lastActivityAt,
    expiresAt: userSessions.expiresAt,
    isActive: userSessions.isActive,
    terminatedAt: userSessions.terminatedAt,
    terminationReason: userSessions.terminationReason,
    createdAt: userSessions.createdAt,
  })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(and(eq(userSessions.id, id), eq(users.orgProfileId, resolvedOrgId)));
  return session;
}

export async function createUserSession(orgProfileId?: string, session: InsertUserSession = { userId: "", ipAddress: "", userAgent: "", expiresAt: new Date() }): Promise<UserSession> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  // Verify user ownership
  const [user] = await db.select().from(users).where(and(eq(users.id, session.userId), eq(users.orgProfileId, resolvedOrgId)));
  if (!user) throw new Error("Unauthorized to create session for this user");

  const [created] = await db.insert(userSessions).values(session).returning();
  return created;
}

export async function updateUserSession(id: string, orgProfileId?: string, data: Partial<UserSession> = {}): Promise<UserSession | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  const [existing] = await db.select()
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(and(eq(userSessions.id, id), eq(users.orgProfileId, resolvedOrgId)));
  
  if (!existing) return undefined;

  const [updated] = await db.update(userSessions).set(data).where(eq(userSessions.id, id)).returning();
  return updated;
}

export async function terminateSession(id: string, orgProfileId?: string, reason: string = "Terminated"): Promise<UserSession | undefined> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  const [existing] = await db.select()
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(and(eq(userSessions.id, id), eq(users.orgProfileId, resolvedOrgId)));
  
  if (!existing) return undefined;

  const [terminated] = await db.update(userSessions).set({
    isActive: false,
    terminatedAt: new Date(),
    terminationReason: reason,
  }).where(eq(userSessions.id, id)).returning();
  return terminated;
}

export async function terminateAllOtherSessions(userId: string, orgProfileId?: string, currentSessionId: string = "", reason: string = "Administrative termination"): Promise<number> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  
  // Verify user ownership
  const [user] = await db.select().from(users).where(and(eq(users.id, userId), eq(users.orgProfileId, resolvedOrgId)));
  if (!user) throw new Error("Unauthorized to terminate sessions for this user");

  const result = await db.update(userSessions).set({
    isActive: false,
    terminatedAt: new Date(),
    terminationReason: reason,
  }).where(
    and(
      eq(userSessions.userId, userId),
      ne(userSessions.id, currentSessionId),
      eq(userSessions.isActive, true)
    )
  ).returning();
  return result.length;
}

export async function getActiveSessionsCount(userId: string, orgProfileId?: string): Promise<number> {
  const resolvedOrgId = orgProfileId || getTenantContext()?.organizationId;
  if (!resolvedOrgId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const result = await db.select({ value: count() })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(
      and(
        eq(userSessions.userId, userId), 
        eq(userSessions.isActive, true),
        eq(users.orgProfileId, resolvedOrgId)
      )
    );
  return result[0]?.value || 0;
}
