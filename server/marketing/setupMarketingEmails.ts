/**
 * MARKETING EMAIL SETUP SCRIPT
 *
 * Run this script to register all marketing email templates with AWS SES
 * Usage: npx tsx server/marketing/setupMarketingEmails.ts
 */

import { marketingEmailService } from "./marketingEmailService";
import { awsSESService } from "../aws/awsSESService";
import { logger } from "../logger";

async function main() {
  logger.info("====================================");
  logger.info("Marketing Email Templates Setup");
  logger.info("====================================\n");

  // Check AWS SES initialization
  if (!awsSESService.isInitialized()) {
    logger.error("❌ AWS SES is not initialized");
    logger.error("Please ensure the following environment variables are set:");
    logger.error("  - AWS_REGION");
    logger.error("  - AWS_ACCESS_KEY_ID");
    logger.error("  - AWS_SECRET_ACCESS_KEY");
    logger.error("  - AWS_SES_FROM_EMAIL\n");
    process.exit(1);
  }

  logger.info("✅ AWS SES initialized\n");

  // Get account info
  const accountInfo = await awsSESService.getAccountInfo();
  if (accountInfo) {
    logger.info("Account Status:");
    logger.info(
      `  - Production Access: ${accountInfo.productionAccessEnabled ? "✅ Yes" : "❌ No (Sandbox Mode)"}`,
    );
    logger.info(`  - Sending Enabled: ${accountInfo.sendingEnabled ? "✅ Yes" : "❌ No"}`);
    logger.info(
      `  - Daily Send Quota: ${accountInfo.sendQuota.sentLast24Hours}/${accountInfo.sendQuota.max24HourSend}`,
    );
    logger.info(`  - Send Rate: ${accountInfo.sendQuota.maxSendRate}/sec\n`);

    if (!accountInfo.productionAccessEnabled) {
      logger.warn("⚠️  WARNING: Your AWS SES account is in SANDBOX mode");
      logger.warn("   You can only send emails to verified addresses.");
      logger.warn("   Request production access: https://console.aws.amazon.com/ses/\n");
    }
  }

  // Register templates
  logger.info("Registering marketing email templates...\n");
  const result = await marketingEmailService.registerMarketingTemplates();

  if (result.success) {
    logger.info(`✅ Successfully registered ${result.registered.length} templates:\n`);
    result.registered.forEach((name) => {
      logger.info(`   ✓ ${name}`);
    });
    logger.info("");
  } else {
    logger.info(
      `⚠️  Registered ${result.registered.length} templates with ${result.errors.length} errors:\n`,
    );

    if (result.registered.length > 0) {
      logger.info("✅ Successful:");
      result.registered.forEach((name) => {
        logger.info(`   ✓ ${name}`);
      });
      logger.info("");
    }

    if (result.errors.length > 0) {
      logger.info("❌ Errors:");
      result.errors.forEach((err) => {
        logger.info(`   ✗ ${err.template}: ${err.error}`);
      });
      logger.info("");
    }
  }

  // List all marketing templates
  const allTemplates = await marketingEmailService.listMarketingTemplates();
  logger.info(`\nTotal marketing templates in AWS SES: ${allTemplates.length}`);

  logger.info("\n====================================");
  logger.info("Setup Complete!");
  logger.info("====================================\n");

  logger.info("Next steps:");
  logger.info("1. Test sending a welcome email");
  logger.info("2. Verify email templates render correctly");
  logger.info("3. Configure email automation in your application\n");
}

main()
  .then(() => {
    logger.info("Exiting...");
    process.exit(0);
  })
  .catch((error) => {
    logger.error("\n❌ Fatal error:", error);
    process.exit(1);
  });
