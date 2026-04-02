async function run() {
  const { backfillMonthlyGovernanceReports } = await import('../cron/monthlyGovernanceJobs');

  console.log('Starting governance report backfill for Jan, Feb, Mar 2026...');
  console.log('Start time:', new Date().toISOString());
  
  const result = await backfillMonthlyGovernanceReports([
    { year: 2026, month: 0 },
    { year: 2026, month: 1 },
    { year: 2026, month: 2 },
  ]);

  console.log('\n========================================');
  console.log('BACKFILL COMPLETE');
  console.log('========================================');
  console.log('Generated:', result.generated);
  console.log('Skipped:', result.skipped);
  console.log('Failed:', result.failed);
  console.log('End time:', new Date().toISOString());

  process.exit(0);
}

run().catch(e => {
  console.error('FATAL:', e);
  process.exit(1);
});
