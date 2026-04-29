// Re-export auth-related types and tables from the main schema
// This file exists for compatibility with the Replit Auth integration

export { users, sessions } from "../schema";
export type { User, UpsertUser } from "../schema";
