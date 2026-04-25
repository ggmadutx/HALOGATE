import { Request } from "express";
import { storage } from "../storage";

export function getSecureOrgProfileId(req: Request): string | null {
  const user = (req as any).user;
  if (!user) return null;
  return user.orgProfileId || null;
}

export async function getSecureOrgProfileIdFromDb(req: Request): Promise<string | null> {
  const user = (req as any).user;
  if (!user) return null;
  if (user.orgProfileId) return user.orgProfileId;
  const userId = user.claims?.sub;
  if (!userId) return null;
  const dbUser = await storage.getUser(userId);
  return dbUser?.orgProfileId || null;
}

export function requireOrgProfileId(req: Request, res: any): string | null {
  const orgProfileId = getSecureOrgProfileId(req);
  if (!orgProfileId) {
    res.status(403).json({ error: "Organization context required" });
    return null;
  }
  return orgProfileId;
}

export function getOrgProfileIdWithAdminOverride(req: Request): string | null {
  const user = (req as any).user;
  if (!user) return null;
  const isPlatformAdmin = user.role === "halogate_admin" || user.isPlatformAdmin;
  if (isPlatformAdmin) {
    return (req.query.orgProfileId as string) || user.orgProfileId || null;
  }
  return user.orgProfileId || null;
}
