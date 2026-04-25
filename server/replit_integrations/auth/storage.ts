import { users, type User, type UpsertUser } from "@shared/models/auth";
import { orgProfiles } from "@shared/schema";
import { db } from "../../db";
import { eq } from "drizzle-orm";
import { logger } from "../../logger";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<any>;
  upsertUser(user: UpsertUser): Promise<any>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<any> {
    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
      with: {
        orgProfile: true,
      },
    });
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<any> {
    const now = new Date();

    // Platform Owner & Testing Account logic
    const platformOwners = (process.env.PLATFORM_OWNER_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase());
    const isPlatformOwner = userData.email && platformOwners.includes(userData.email.toLowerCase());
    const isTestAccount =
      userData.email &&
      userData.email.toLowerCase() ===
        (process.env.TEST_USER_EMAIL || "test@halogate.com").toLowerCase();

    const assignedRole = isPlatformOwner || isTestAccount ? "halogate_admin" : "admin";

    // Helper to get user with profile
    const getUserWithProfile = async (id: string) => {
      return db.query.users.findFirst({
        where: eq(users.id, id),
        with: {
          orgProfile: true,
        },
      });
    };

    // First check if user exists by email
    if (userData.email) {
      const [existingByEmail] = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));
      if (existingByEmail) {
        if (existingByEmail.status === "deactivated" || existingByEmail.status === "suspended") {
          return existingByEmail;
        }

        await db
          .update(users)
          .set({
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            lastLoginAt: now,
            updatedAt: now,
            role: assignedRole, // Ensure role matches current platform ownership status
            status: isPlatformOwner ? "active" : existingByEmail.status, // Prevent deactivation of owners
          })
          .where(eq(users.email, userData.email));

        return getUserWithProfile(existingByEmail.id);
      }
    }

    // Check if user exists by ID
    if (userData.id) {
      const [existingById] = await db.select().from(users).where(eq(users.id, userData.id));
      if (existingById) {
        if (existingById.status === "deactivated" || existingById.status === "suspended") {
          return existingById;
        }

        await db
          .update(users)
          .set({
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            email: userData.email,
            lastLoginAt: now,
            updatedAt: now,
            role: assignedRole,
            status: isPlatformOwner ? "active" : existingById.status,
          })
          .where(eq(users.id, userData.id));

        return getUserWithProfile(userData.id);
      }
    }

    // New user
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        status: "active",
        role: assignedRole,
        lastLoginAt: now,
      })
      .returning();

    try {
      const orgName = userData.firstName
        ? `${userData.firstName}'s Organization`
        : userData.email
          ? `${userData.email.split("@")[0]}'s Organization`
          : "My Organization";

      const [newOrg] = await db
        .insert(orgProfiles)
        .values({
          name: orgName,
          industry: "technology",
          size: "startup",
          currentStage: "onboarding",
          onboardingCompleted: false,
          subscriptionTier: "diy",
          createdBy: user.id,
        })
        .returning();

      await db
        .update(users)
        .set({
          orgProfileId: newOrg.id,
          role: assignedRole,
          updatedAt: now,
        })
        .where(eq(users.id, user.id));

      return getUserWithProfile(user.id);
    } catch (orgError) {
      logger.error("Failed to auto-create org profile for new user", { error: orgError });
      return user;
    }
  }
}

export const authStorage = new AuthStorage();
