import { AIAgentService } from "../src/modules/ai-agent/service";
import { storage } from "../server/storage";
import { createGriotPredictiveAlert } from "../server/storage/regulatoryIngestionStorage";
import { sendSlackNotification } from "../server/utils/notifications";
import { logger } from "../server/logger";

async function testHorizonScan() {
  const aiAgentService = new AIAgentService();

  const mockSignal = {
    title: "SEC Adopts Rules on Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure",
    regions: ["US"],
    content: `
      The Securities and Exchange Commission today adopted rules requiring registrants to disclose material cybersecurity incidents they experience and to disclose on an annual basis material information regarding their cybersecurity risk management, strategy, and governance. The Commission also adopted rules requiring foreign private issuers to make comparable disclosures.
      Specifically, the new rules will require registrants to disclose on the new Item 1.05 of Form 8-K any cybersecurity incident they determine to be material and to describe the material aspects of the incident's nature, scope, and timing, as well as its material impact or reasonably likely material impact on the registrant. An Item 1.05 Form 8-K will generally be due four business days after a registrant determines that a cybersecurity incident is material.
      The new rules also add Regulation S-K Item 106, which will require registrants to describe their processes, if any, for assessing, identifying, and managing material risks from cybersecurity threats.
    `
  };

  try {
    logger.info("Starting Horizon Scan Test...");
    
    // 1. Run the AI Agent to parse the raw signal
    const intelligence = await aiAgentService.analyzeRegulatoryUpdate(mockSignal);
    
    logger.info("=== DECISION-GRADE INTELLIGENCE EXTRACTED ===");
    console.log(JSON.stringify(intelligence, null, 2));
    logger.info("=============================================");

    // 2. Fetch a dummy OrgProfileId to test DB insertion
    const orgProfiles = await storage.getOrgProfiles();
    if (orgProfiles.length === 0) {
      logger.warn("No org profiles found in DB, skipping database insertion test.");
      process.exit(0);
    }
    const testOrgId = orgProfiles[0].id;

    // 3. Save to database using the dedicated ingestion storage function
    logger.info("Saving actionables to the database...");
    const [alert] = await createGriotPredictiveAlert({
      orgProfileId: testOrgId,
      headline: intelligence.headline,
      griotAdvice: intelligence.actionables.map((a: any) => `[${a.businessFunction.toUpperCase()}] ${a.advice}`).join("\n"),
      urgency: intelligence.urgency,
      impactLevel: intelligence.impactLevel,
      businessFunction: intelligence.actionables[0]?.businessFunction || "policy"
    });

    logger.info(`Saved to Database with Alert ID: ${alert.id}`);

    // 4. Test Webhook Notification
    logger.info("Attempting to send webhook to Slack...");
    await sendSlackNotification({
      channel: "#regulatory-alerts",
      severity: intelligence.urgency === "critical" ? "critical" : "warning",
      text: `*🚨 New Regulatory Signal Detected: ${intelligence.headline}*`,
      attachments: [
        {
          color: intelligence.urgency === "critical" ? "#ff0000" : "#ffcc00",
          fields: [
            { title: "Impact Level", value: intelligence.impactLevel, short: true },
            { title: "Urgency", value: intelligence.urgency, short: true },
            { title: "Affected Regions", value: (intelligence.affectedJurisdictions || []).join(", "), short: false },
            { title: "Actionables", value: intelligence.actionables.map((a: any) => `• *${a.businessFunction}*: ${a.advice}`).join("\\n"), short: false }
          ]
        }
      ]
    }).catch(err => logger.warn(`Slack webhook skipped or failed: ${err.message} (This is expected if SLACK_WEBHOOK_URL is not set)`));

    logger.info("Horizon Scan Test Completed Successfully.");
    process.exit(0);
  } catch (error) {
    logger.error("Horizon Scan Test Failed:", error);
    process.exit(1);
  }
}

testHorizonScan();
