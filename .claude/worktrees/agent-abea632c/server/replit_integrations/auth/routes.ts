import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { db } from "../../db";
import { orgProfiles } from "@shared/schema";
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
      
      // Return user with subscription tier for entitlement checks
      res.json({
        ...dbUser,
        subscriptionTier,
      });
    } catch (error) {
      logger.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
