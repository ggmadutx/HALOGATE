import { db } from "../db";
import { rawRegulatoryIngestion } from "@shared/schema";
import { logger } from "../logger";

const caEoData = {
  sourceUrl: "https://www.gov.ca.gov/wp-content/uploads/2026/03/EO-N-5-26-Trusted-AI.pdf",
  sourceName: "California Governor's Office",
  jurisdiction: "US-CA",
  isDraft: false,
  processingStatus: "PENDING",
  rawContent: `Executive Order N-5-26: Strengthening California’s AI Safety and Procurement Standards.
  
  This order establishes a 120-day mandate for all state agencies and vendors to implement:
  1. Harmful Bias Mitigation: Mandatory inventory of all AI systems and periodic bias impact assessments.
  2. Civil Rights Protection: Explicit controls to prevent algorithmic discrimination in state-funded programs.
  3. Illegal Content Prevention: Robust guardrails against CSAM and unauthorized synthetic imagery.
  
  Compliance Deadline: July 2026. Non-compliance will result in procurement suspension.`,
};

async function ingestCaEo() {
  console.log("🚀 Ingesting California EO N-5-26 into Sovereign Pipeline...");
  try {
    const [inserted] = await db
      .insert(rawRegulatoryIngestion)
      .values(caEoData)
      .returning();
    
    console.log(`✅ Ingested successfully. ID: ${inserted.id}`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Ingestion failed:", error);
    process.exit(1);
  }
}

ingestCaEo();
