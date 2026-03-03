import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { logger } from "../logger";

export * from './shared';

export interface RouteRegistrationDeps {
  storage: typeof import('../storage').storage;
  isAuthenticated: typeof import('../replit_integrations/auth').isAuthenticated;
}

export type RouteRegistrationFn = (
  app: Express, 
  deps: RouteRegistrationDeps
) => void;

export function createRouteModule(
  prefix: string,
  registerFn: RouteRegistrationFn
): RouteRegistrationFn {
  return (app, deps) => {
    logger.info(`[Routes] Registering ${prefix} routes`);
    registerFn(app, deps);
  };
}
