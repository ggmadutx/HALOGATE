async function run() {
  const { backfillMonthlyGovernanceReports } = await import("../cron/monthlyGovernanceJobs");
  const { logger } = await import("../logger");

  const orgId = process.env.HALOGATE_ORG_ID;
  const monthsArg = process.argv[2] || "0,1,2";
  const year = parseInt(process.argv[3] || "2026", 10);
  const months = monthsArg.split(",").map((m) => ({ year, month: parseInt(m.trim(), 10) }));

  logger.info(
    `Backfilling ${months.length} month(s) for ${orgId ? `org ${orgId}` : "all non-demo orgs"}...`,
  );

  const result = await backfillMonthlyGovernanceReports(months, { orgId: orgId || undefined });

  logger.info("\n========================================");
  logger.info("BACKFILL COMPLETE");
  logger.info("========================================");
  logger.info(`Generated: ${result.generated}`);
  logger.info(`Skipped: ${result.skipped}`);
  logger.info(`Failed: ${result.failed}`);
  result.details.forEach((d: string) => logger.info(`  ${d}`));

  process.exit(0);
}

run().catch(async (e) => {
  const { logger } = await import("../logger");
  logger.error(`FATAL: ${e.message}`);
  process.exit(1);
});
