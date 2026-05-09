import { db, withTenantRLS, withPlatformContext } from "../db";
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

export async function getUser(id: string): Promise<User | undefined> {
  return withPlatformContext(async (tx) => {
    const [user] = await tx.select().from(users).where(eq(users.id, id));
    return user;
  });
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  return withPlatformContext(async (tx) => {
    const [user] = await tx.select().from(users).where(eq(users.email, email));
    return user;
  });
}

export async function upsertUser(userData: UpsertUser): Promise<User> {
    return await withPlatformContext(async (tx) => {
      // First try to find existing user by email
      if (userData.email) {
        const [existingUser] = await tx.select().from(users).where(eq(users.email, userData.email));
        if (existingUser) {
          // Update existing user by email. Only include fields that were
          // explicitly provided in `userData` so callers (e.g. OIDC profile
          // refresh) cannot accidentally clobber server-managed fields like
          // `role` or `orgProfileId` by passing partial data.
          const updateSet: Record<string, unknown> = { updatedAt: new Date() };
          if (userData.firstName !== undefined) updateSet.firstName = userData.firstName;
          if (userData.lastName !== undefined) updateSet.lastName = userData.lastName;
          if (userData.profileImageUrl !== undefined) updateSet.profileImageUrl = userData.profileImageUrl;
          if (userData.role !== undefined) updateSet.role = userData.role;
          if (userData.orgProfileId !== undefined) updateSet.orgProfileId = userData.orgProfileId;
          const [updated] = await tx
            .update(users)
            .set(updateSet)
            .where(eq(users.email, userData.email))
            .returning();
          return await updated;
        }
      }

      // Insert new user (with conflict on id for edge cases)
      return await withPlatformContext(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values(userData)
          .onConflictDoUpdate({
            target: users.id,
            set: {
              ...userData,
              updatedAt: new Date(),
            },
          })
          .returning();
        return await user;
      });
    });
}

export async function getAllUsers(orgProfileId?: string): Promise<User[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(users).where(eq(users.orgProfileId, orgProfileId)).orderBy(desc(users.createdAt));
    });
  }
  return withPlatformContext(async (tx) => {
    return tx.select().from(users).orderBy(desc(users.createdAt)).limit(500);
  });
}

export async function getUsersByOrgProfile(orgProfileId: string): Promise<User[]> {
  return withTenantRLS(orgProfileId, async (tx) => {
    return tx.select().from(users).where(eq(users.orgProfileId, orgProfileId)).orderBy(desc(users.createdAt));
  });
}

export async function getUserPreferences(userId: string): Promise<UserPreferences | null> {
  return withPlatformContext(async (tx) => {
    const [prefs] = await tx.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    return prefs || null;
  });
}

export async function upsertUserPreferences(userId: string, prefs: Partial<InsertUserPreferences>): Promise<UserPreferences> {
  const existing = await getUserPreferences(userId);
  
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
  
  return withPlatformContext(async (tx) => {
    try {
      const [result] = await tx
        .insert(userPreferences)
        .values({ userId, ...mergedPrefs })
        .onConflictDoUpdate({
          target: userPreferences.userId,
          set: { ...mergedPrefs, updatedAt: new Date() },
        })
        .returning();
      return result;
    } catch (err: any) {
      if (err?.code === '23503' && err?.constraint?.includes('user_id') && process.env.DEV_AUTH_BYPASS === 'true') {
        logger.warn(`Auto-creating missing user record for ${userId} (dev mode only)`);
        await tx.insert(users).values({ id: userId, email: `${userId}@dev.local` }).onConflictDoNothing();
        const [result] = await tx
          .insert(userPreferences)
          .values({ userId, ...mergedPrefs })
          .onConflictDoUpdate({
            target: userPreferences.userId,
            set: { ...mergedPrefs, updatedAt: new Date() },
          })
          .returning();
        return result;
      }
      throw err;
    }
  });
}

export async function updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  });
}

export async function getUserSessions(userId: string, orgProfileId?: string): Promise<UserSession[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      // Verify user belongs to org via JOIN for defense-in-depth
      return tx.select({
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
          eq(users.orgProfileId, orgProfileId)
        ))
        .orderBy(desc(userSessions.loginAt));
    });
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getUserSessions() called without orgProfileId - user ownership not verified');
  return withPlatformContext(async (tx) => {
    return tx.select().from(userSessions)
      .where(eq(userSessions.userId, userId))
      .orderBy(desc(userSessions.loginAt));
  });
}

export async function getUserSession(id: string): Promise<UserSession | undefined> {
  return withPlatformContext(async (tx) => {
    const [session] = await tx.select().from(userSessions).where(eq(userSessions.id, id));
    return session;
  });
}

export async function createUserSession(session: InsertUserSession): Promise<UserSession> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(userSessions).values(session).returning();
    return created;
  });
}

export async function updateUserSession(id: string, data: Partial<UserSession>): Promise<UserSession | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx.update(userSessions).set(data).where(eq(userSessions.id, id)).returning();
    return updated;
  });
}

export async function terminateSession(id: string, reason: string): Promise<UserSession | undefined> {
  return withPlatformContext(async (tx) => {
    const [terminated] = await tx.update(userSessions).set({
      isActive: false,
      terminatedAt: new Date(),
      terminationReason: reason,
    }).where(eq(userSessions.id, id)).returning();
    return terminated;
  });
}

export async function terminateAllOtherSessions(userId: string, currentSessionId: string, reason: string): Promise<number> {
  return withPlatformContext(async (tx) => {
    const result = await tx.update(userSessions).set({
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
  });
}

export async function getActiveSessionsCount(userId: string): Promise<number> {
  return withPlatformContext(async (tx) => {
    const result = await tx.select({ value: count() }).from(userSessions).where(
      and(eq(userSessions.userId, userId), eq(userSessions.isActive, true))
    );
    return result[0]?.value || 0;
  });
}
