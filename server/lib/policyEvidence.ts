import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface PolicyEvidenceItem {
  file: string;
  sha256: string;
  bytes: number;
}

export function loadPolicyEvidence(dir = join(process.cwd(), "policies")): PolicyEvidenceItem[] {
  try {
    return readdirSync(dir)
      .filter((file) => file.endsWith(".md"))
      .sort()
      .map((file) => {
        const body = readFileSync(join(dir, file));
        return {
          file,
          sha256: createHash("sha256").update(body).digest("hex"),
          bytes: body.length,
        };
      });
  } catch {
    return [];
  }
}
