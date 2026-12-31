import { pool } from "../db";

export type ComponentStatus = "operational" | "unavailable";

export type ServiceHealth = {
  status: "ok" | "degraded";
  service: "halogate-v1";
  checkedAt: string;
  components: {
    api: ComponentStatus;
    database: ComponentStatus;
    timestamps: ComponentStatus;
  };
};

export async function checkServiceHealth(): Promise<ServiceHealth> {
  let database: ComponentStatus = "unavailable";
  try {
    await pool.query("SELECT 1");
    database = "operational";
  } catch {
    database = "unavailable";
  }

  const tsaUrl = process.env.RFC3161_TSA_URL || "https://freetsa.org/tsr";
  const timestamps: ComponentStatus = tsaUrl.startsWith("https://") ? "operational" : "unavailable";
  const status = database === "operational" && timestamps === "operational" ? "ok" : "degraded";

  return {
    status,
    service: "halogate-v1",
    checkedAt: new Date().toISOString(),
    components: {
      api: "operational",
      database,
      timestamps,
    },
  };
}

export function statusLabel(value: ComponentStatus | "ok" | "degraded"): string {
  if (value === "ok" || value === "operational") return "Operational";
  if (value === "degraded") return "Degraded";
  return "Unavailable";
}
