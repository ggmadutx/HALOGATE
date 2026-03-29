import { users, type User, type UpsertUser } from "@shared/models/auth";
import { orgProfiles } from "@shared/schema";
import { db } from "../../db";
import { eq } from "drizzle-orm";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const now = new Date();
    
    // First check if user exists by email (handles case where user was pre-created with different ID)
    if (userData.email) {
      const [existingByEmail] = await db.select().from(users).where(eq(users.email, userData.email));
      if (existingByEmail) {
        // SECURITY: Check if user is deactivated - do NOT update lastLoginAt or allow login
        if (existingByEmail.status === 'deactivated' || existingByEmail.status === 'suspended') {
          // Return existing user without updating - auth layer will handle rejection
          return existingByEmail;
        }
        
        // Update existing user by email - ONLY update profile fields from auth provider
        // IMPORTANT: Never overwrite role, status, orgProfileId, or deactivation fields
        const [updated] = await db
          .update(users)
          .set({
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            lastLoginAt: now,
            updatedAt: now,
          })
          .where(eq(users.email, userData.email))
          .returning();
        return updated;
      }
    }
    
    // Check if user exists by ID first (ID is required from auth provider)
    if (userData.id) {
      const [existingById] = await db.select().from(users).where(eq(users.id, userData.id));
      if (existingById) {
        // SECURITY: Check if user is deactivated
        if (existingById.status === 'deactivated' || existingById.status === 'suspended') {
          return existingById;
        }
        
        // Update existing user - ONLY update profile fields from auth provider
        const [updated] = await db
          .update(users)
          .set({
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            email: userData.email, // Email can be updated from auth
            lastLoginAt: now,
            updatedAt: now,
          })
          .where(eq(users.id, userData.id))
          .returning();
        return updated;
      }
    }
    
    // New user - insert with default active status
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        status: 'active',
        lastLoginAt: now,
      })
      .returning();

    try {
      const orgName = userData.firstName
        ? `${userData.firstName}'s Organization`
        : userData.email
          ? `${userData.email.split('@')[0]}'s Organization`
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

      const [updatedUser] = await db
        .update(users)
        .set({
          orgProfileId: newOrg.id,
          role: "admin",
          updatedAt: now,
        })
        .where(eq(users.id, user.id))
        .returning();

      return updatedUser;
    } catch (orgError) {
      console.error("Failed to auto-create org profile for new user:", orgError);
      return user;
    }
  }
}

export const authStorage = new AuthStorage();
