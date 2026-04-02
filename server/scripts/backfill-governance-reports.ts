async function run() {
  const { backfillMonthlyGovernanceReports } = await import('../cron/monthlyGovernanceJobs');

  const orgId = process.env.HALOGATE_ORG_ID;
  const monthsArg = process.argv[2] || '0,1,2';
  const year = parseInt(process.argv[3] || '2026', 10);
  const months = monthsArg.split(',').map(m => ({ year, month: parseInt(m.trim(), 10) }));

  console.log(`Backfilling ${months.length} month(s) for ${orgId ? `org ${orgId}` : 'all non-demo orgs'}...`);
  
  const result = await backfillMonthlyGovernanceReports(months, { orgId: orgId || undefined });

  console.log('\n========================================');
  console.log('BACKFILL COMPLETE');
  console.log('========================================');
  console.log('Generated:', result.generated);
  console.log('Skipped:', result.skipped);
  console.log('Failed:', result.failed);
  result.details.forEach((d: string) => console.log(' ', d));

  process.exit(0);
}

run().catch(e => {
  console.error('FATAL:', e);
  process.exit(1);
});
