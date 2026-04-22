import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { db } from "../../db";
import { orgProfiles, platformStaff } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../../logger";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  // Get current authenticated user with entitlements
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;

      if (user.isDemo) {
        return res.json({
          id: user.claims.sub,
          email: "demo@halogate.io",
          firstName: "Demo",
          lastName: "User",
          role: "viewer",
          orgProfileId: user.orgProfileId,
          isDemo: true,
          demoLabel: user.demoLabel,
          demoScenario: user.demoScenario || null,
          demoScenarioMeta: user.demoScenarioMeta || null,
          subscriptionTier: "professional",
        });
      }

      const userId = req.user.claims.sub;
      const dbUser = await authStorage.getUser(userId);
      
      if (!dbUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Fetch subscription tier from org profile
      let subscriptionTier = "diy"; // Default tier
      if (dbUser.orgProfileId) {
        const [orgProfile] = await db
          .select({ subscriptionTier: orgProfiles.subscriptionTier })
          .from(orgProfiles)
          .where(eq(orgProfiles.id, dbUser.orgProfileId));
        
        if (orgProfile?.subscriptionTier) {
          subscriptionTier = orgProfile.subscriptionTier;
        }
      }
      
      // Check if this user also has a platform staff record (advisory or otherwise)
      const email = dbUser.email || req.user.claims?.email;
      let platformStaffRole: string | null = null;
      if (email) {
        const [staffRecord] = await db
          .select({ role: platformStaff.role })
          .from(platformStaff)
          .where(eq(platformStaff.email, email))
          .limit(1);
        platformStaffRole = staffRecord?.role ?? null;
      }

      // Return user with subscription tier and platform staff role for portal routing
      res.json({
        ...dbUser,
        subscriptionTier,
        ...(platformStaffRole ? { platformStaffRole } : {}),
      });
    } catch (error) {
      logger.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
