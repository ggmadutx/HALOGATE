import { z } from "zod";

export const validateFileRequestSchema = z.object({
  fileName: z.string().min(1, "fileName is required"),
  oamCode: z.string().min(1, "oamCode is required"),
  fileSizeMb: z.number().positive().optional(),
});

export const healthCheckRequestSchema = z.object({
  oamCode: z.string().optional(),
  protocol: z.enum(["sftp", "https", "api"]).optional(),
  testEndpointsOnly: z.boolean().optional(),
});

export const healthCheckScheduleSchema = z.object({
  action: z.enum(["start", "stop"]),
  intervalMs: z.number().min(60000).max(86400000).optional(),
});

export const protocolParamSchema = z.enum(["sftp", "https", "api"]);

export type ValidateFileRequest = z.infer<typeof validateFileRequestSchema>;
export type HealthCheckRequest = z.infer<typeof healthCheckRequestSchema>;
export type HealthCheckSchedule = z.infer<typeof healthCheckScheduleSchema>;
